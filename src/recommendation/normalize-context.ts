import type {
  ProductType, Tone, Density, UsageFrequency, TrustLevel, TaskTag, OntologyTerm,
} from '../types.js';
import type { CatalogRepository } from '../catalog/repository.js';
import type { ProductContext, ResolvedContext, ResolvedFacet, FacetSource } from './types.js';
import { describedColorModes, namedColorMode, readConstraint, type ReadConstraint } from './constraints.js';
import { requestKeys } from './lexicon.js';
import { CHANGELOG_PAGE, PAGE_ROLES, PAGE_ROLE_PROFILES, SITE_NAMES, type PageRole } from './page-roles.js';
import { withoutStorage } from './storage-verb.js';

function norm(s: string): string {
  return s.normalize('NFKC').toLowerCase();
}

function haystack(ctx: ProductContext): string {
  return norm([ctx.productDescription, ...(ctx.audience ?? []), ...(ctx.primaryTasks ?? [])].join('\n'));
}

/**
 * "운영 시간" and "運営時間" say when a place is open. The ontology lists "운영" (operations) for operational software and
 * for the manage task, so a pottery studio's opening hours used to make it a SaaS dashboard.
 */
const withoutOpeningHours = (text: string) => text.replace(/운영 ?(?:시간|요일)|운영일(?!정)|運営(?:時間|日)/g, ' ');

/** Tone words the catalog ontology lacks. "luxury" already reads as premium there; these say the same. */
const TONE_ALIASES: Record<string, readonly string[]> = { premium: ['명품', '프리미엄', 'プレミアム', 'ラグジュアリー'] };

const CJK = /[぀-ヿ㐀-鿿가-힯]/;

/**
 * Does a normalized needle occur in the normalized text?
 * - CJK needles: substring match (CJK has no word boundaries). A space in one also matches no space, because Korean
 *   writes both "랜딩 페이지" and "랜딩페이지".
 * - Latin needles: WORD-BOUNDARY match, so short aliases ('bi', 'ops', 'kb') don't
 *   collide with unrelated substrings ('bi' inside 'mobile', 'art' inside 'startup').
 * - `inflect` also accepts -s/-es/-ed/-ing forms of needles of 4+ letters ("monitoring" for
 *   "monitor"). Only task tags opt in: a wrong task tag shifts one score factor, while a wrong
 *   product type or tone would redirect the whole recommendation.
 */
function needleMatches(nn: string, text: string, inflect = false): boolean {
  if (nn.length < 2) return false;
  const esc = nn.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (CJK.test(nn)) return nn.includes(' ') ? new RegExp(esc.replace(/ /g, '\\s*')).test(text) : text.includes(nn);
  if (!text.includes(nn.slice(0, -1))) return false; // every form below keeps this stem; skip compiling the pattern
  let form = esc;
  if (inflect && nn.length >= 4) form = nn.endsWith('e') ? `${esc.slice(0, -1)}(?:e|es|ed|ing)` : `${esc}(?:s|es|ed|ing)?`;
  return new RegExp(`(?:^|[^a-z0-9])${form}(?:[^a-z0-9]|$)`).test(text);
}

/**
 * Ontology value with the MOST SPECIFIC (longest) matched alias — not first-in-array, so a
 * strong specific signal ('trading') beats a generic one ('app') regardless of array order
 * (round 4: multi-signal collision resolved by array order). Tie → earlier in array.
 */
function matchSingle(text: string, terms: OntologyTerm[]): { value: string; alias: string } | null {
  let best: { value: string; alias: string; len: number } | null = null;
  for (const term of terms) {
    for (const n of [term.value, ...term.aliases]) {
      const nn = norm(n);
      if (needleMatches(nn, text) && (!best || nn.length > best.len)) best = { value: term.value, alias: n, len: nn.length };
    }
  }
  return best ? { value: best.value, alias: best.alias } : null;
}

function matchMulti(text: string, terms: OntologyTerm[], inflect = false): string[] {
  const out: string[] = [];
  for (const term of terms) {
    if ([term.value, ...term.aliases].some((n) => needleMatches(norm(n), text, inflect))) out.push(term.value);
  }
  return out;
}

function facet<T>(value: T, source: FacetSource, evidence?: string): ResolvedFacet<T> {
  return evidence ? { value, source, evidence } : { value, source };
}

export function normalizeContext(raw: ProductContext, repo: CatalogRepository): ResolvedContext {
  const ont = repo.ontology;
  const hay = haystack(raw);
  const assumptions: string[] = [];
  const missingInformation: string[] = [];

  let productType: ResolvedFacet<ProductType>;
  if (raw.productType) {
    productType = facet(raw.productType, 'explicit');
  } else {
    const m = matchSingle(withoutOpeningHours(withoutStorage(hay)), ont.productTypes);
    if (m && m.value !== 'other') {
      productType = facet(m.value as ProductType, 'inferred', `matched "${m.alias}"`);
      assumptions.push(`productType inferred as ${m.value} (from "${m.alias}")`);
    } else {
      productType = facet('other', 'default');
      missingInformation.push('explicit productType');
    }
  }

  const archetype = repo.getProduct(productType.value);

  let pageRole: ResolvedFacet<PageRole> | undefined;
  let ownSite = false;
  if (raw.pageRole) {
    pageRole = facet(raw.pageRole, 'explicit');
  } else {
    const m = matchPageRole(norm(raw.productDescription), productType.value);
    if (m) {
      pageRole = facet(m.value, 'inferred', `matched "${m.alias}"`);
      ownSite = m.site && productType.value === 'other';
      assumptions.push(`pageRole inferred as ${m.value} (from "${m.alias}")`);
    }
  }
  // A dentist's or a church's homepage is not a campaign seen once, and nothing else is known about it, so the role
  // sets no defaults: assuming some would rank styles on facts the brief never gave.
  const role = pageRole && !ownSite ? PAGE_ROLE_PROFILES[pageRole.value] : undefined;

  let tones: ResolvedFacet<Tone[]>;
  if (raw.tone && raw.tone.length) {
    tones = facet(raw.tone, 'explicit');
  } else {
    const matched = matchMulti(hay, ont.tones.map((t) => ({ ...t, aliases: [...t.aliases, ...(TONE_ALIASES[t.value] ?? [])] }))) as Tone[];
    if (matched.length) {
      tones = facet(matched, 'inferred', matched.join(', '));
      assumptions.push(`tones inferred as ${matched.join(', ')}`);
    } else {
      tones = facet([], 'default');
    }
  }

  // A page role decides how dense the page is and how often it is used before the product type does: a landing page
  // for an operational product is read once, not worked in all day.
  const density = resolveOrdinal<Density>(
    raw.density, archetype?.defaultDensity, 'medium', 'density', assumptions, !!archetype, role && pageRole && { value: role.density, role: pageRole.value },
  );
  const usageFrequency = resolveOrdinal<UsageFrequency>(
    raw.usageFrequency, archetype?.defaultUsageFrequency, 'occasional', 'usageFrequency', assumptions, !!archetype,
    role && pageRole && { value: role.usageFrequency, role: pageRole.value },
  );
  const trustSensitivity = resolveOrdinal<TrustLevel>(
    raw.trustSensitivity, archetype?.defaultTrust, 'medium', 'trustSensitivity', assumptions, !!archetype,
  );

  let primaryTaskTags: ResolvedFacet<TaskTag[]>;
  const statedTasks = matchMulti(norm((raw.primaryTasks ?? []).join(' ')), ont.taskTags, true) as TaskTag[];
  // Tasks the caller stated win outright; the description only fills the gap when none of them names a task.
  const describedTasks = statedTasks.length ? [] : matchMulti(withoutOpeningHours(norm(raw.productDescription)), ont.taskTags, true) as TaskTag[];
  if (statedTasks.length) {
    primaryTaskTags = facet(statedTasks, 'explicit');
  } else if (describedTasks.length) {
    primaryTaskTags = facet(describedTasks, 'inferred', describedTasks.join(', '));
    assumptions.push(`primaryTasks inferred as ${describedTasks.join(', ')} (from the description)`);
  } else {
    primaryTaskTags = facet([], 'default');
    missingInformation.push('explicit primary tasks');
  }

  const constraints: ReadConstraint[] = [];
  for (const text of raw.constraints ?? []) {
    const { needs, unread } = readConstraint(text);
    if (needs.length) constraints.push({ text, needs });
    for (const clause of unread) missingInformation.push(`constraint not used to rank styles, apply it while building: ${clause}`);
  }
  const statedMode = constraints.some(({ needs }) => needs.includes('dark-mode') || needs.includes('light-mode'));
  const described = statedMode ? undefined : describedColorModes(raw.productDescription);
  if (described) {
    constraints.push(described);
    assumptions.push(`color mode inferred as ${described.needs.join(' and ')} (from "${described.text}")`);
  } else if (!statedMode) {
    const named = namedColorMode(raw.productDescription);
    if (named) missingInformation.push(`color mode: the description names "${named}" but it is unclear whether the page needs it, so it was not used; state it in constraints if it does`);
  }

  const { avoidStyleIds, avoidAestheticTerms, avoidedStyleIdsViaAesthetic } = resolveAvoid(raw.avoid ?? [], repo, missingInformation);


  return {
    productType, ...(pageRole ? { pageRole } : {}), ...(role?.productType ? { pageProductType: role.productType } : {}), tones, density, usageFrequency, trustSensitivity, primaryTaskTags,
    constraints, avoidStyleIds, avoidAestheticTerms, avoidedStyleIdsViaAesthetic,
    requestKeys: requestKeys(hay),
    tieSeed: norm(raw.productDescription).replace(/\s+/g, ' ').trim(),
    assumptions, missingInformation,
  };
}

// "Dental clinic website", "치과 웹사이트": the brief ends its first thought on the site itself, so the page is the
// business's own site. "Website builder" and "사이트 분석 도구" do not.
const OWN_SITE = /(?:(?<![a-z])(?:website|web site)(?=\s*(?:$|[.,;:(\n]|(?:for|with|that|to) ))|(?:웹\s?)?사이트(?=\s*(?:$|[.,;:(\n]|를|입니다|제작|만들|리뉴얼))|(?:ウェブ|web)?サイト(?=\s*(?:$|[.,;:(\n、。]|を|です|制作|の制作)))/;

const escaped = (name: string) => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s*');

/** "관리자 콘솔의 변경 이력 페이지", "changelog page for the admin panel": the page is the changelog, the other name its owner. */
function ownsChangelog(page: string, changelog: string, text: string): boolean {
  const [owner, log] = [escaped(page), escaped(changelog)];
  return new RegExp(`${owner}(?:의|の)?\\s*${log}|${log}\\s+(?:for|of|in|on)\\s[^.,;\\n]*${owner}`).test(text);
}

/**
 * The page role the description names: the longest (most specific) alias of any role, else the longest hint, else a
 * plain "website" when no known product type explains it better. A changelog page counts when none of these is named.
 */
function matchPageRole(text: string, productType: ProductType): { value: PageRole; alias: string; site: boolean } | null {
  const changelog = CHANGELOG_PAGE.exec(text)?.[0];
  for (const kind of ['aliases', 'hints'] as const) {
    let best: { value: PageRole; alias: string; len: number } | null = null;
    for (const value of PAGE_ROLES) {
      for (const alias of PAGE_ROLE_PROFILES[value][kind] ?? []) {
        const nn = norm(alias);
        if (needleMatches(nn, text) && (!best || nn.length > best.len)) best = { value, alias, len: nn.length };
      }
    }
    if (best && changelog && ownsChangelog(norm(best.alias), changelog, text)) break;
    if (best) return { value: best.value, alias: best.alias, site: SITE_NAMES.includes(best.alias) };
  }
  // "웹사이트와 릴리스 노트 페이지" is read as "웹사이트".
  const site = OWN_SITE.exec(changelog ? text.replace(new RegExp(`\\s*(?:와|및|と|や|and|&)\\s*(?:an?\\s+)?${escaped(changelog)}`), '') : text);
  if (changelog && (!site || ownsChangelog(site[0], changelog, text))) return { value: 'docs', alias: changelog, site: false };
  return site && productType === 'other' ? { value: 'marketing-landing', alias: site[0], site: true } : null;
}

function resolveOrdinal<T extends string>(
  explicit: T | undefined, archetypeDefault: T | undefined, globalDefault: T,
  name: string, assumptions: string[], hasArchetype: boolean, roleDefault?: { value: T; role: PageRole } | false,
): ResolvedFacet<T> {
  if (explicit) return { value: explicit, source: 'explicit' };
  if (roleDefault) {
    assumptions.push(`${name} defaulted to ${roleDefault.value} (page role ${roleDefault.role})`);
    return { value: roleDefault.value, source: 'inferred', evidence: `page role ${roleDefault.role}` };
  }
  if (archetypeDefault && hasArchetype) {
    assumptions.push(`${name} defaulted to ${archetypeDefault} (product archetype)`);
    return { value: archetypeDefault, source: 'inferred', evidence: 'archetype default' };
  }
  assumptions.push(`${name} defaulted to ${globalDefault} (conservative)`);
  return { value: globalDefault, source: 'default' };
}

function resolveAvoid(
  avoid: string[], repo: CatalogRepository, missingInformation: string[],
): { avoidStyleIds: string[]; avoidAestheticTerms: string[]; avoidedStyleIdsViaAesthetic: string[] } {
  const avoidStyleIds = new Set<string>();
  const avoidAestheticTerms: string[] = [];
  const avoidedStyleIdsViaAesthetic = new Set<string>();
  const styles = repo.allStyles();

  for (const rawTerm of avoid) {
    const term = norm(rawTerm);
    if (!term) continue;
    const tokens = term.split(/[^a-z0-9가-힣ぁ-んァ-ヶ一-龯]+/).filter((t) => t.length >= 3);

    let directHit = false;
    for (const s of styles) {
      if (s.id === term || term.includes(s.id) || s.id.includes(term)) { avoidStyleIds.add(s.id); directHit = true; }
      const names = [s.name.en, s.name.ko, s.name.ja].map(norm);
      if (names.some((n) => n && (n === term || term.includes(n)))) { avoidStyleIds.add(s.id); directHit = true; }
    }
    if (directHit) continue;

    let aestheticHit = false;
    for (const s of styles) {
      const bag = norm([s.id, ...s.tags, ...s.recommendationFacets.risks, s.name.en].join(' '));
      if (tokens.some((tok) => bag.includes(tok))) { avoidedStyleIdsViaAesthetic.add(s.id); aestheticHit = true; }
    }
    if (aestheticHit) {
      avoidAestheticTerms.push(rawTerm);
    } else {
      missingInformation.push(`uninterpretable avoid: ${rawTerm}`);
    }
  }

  return {
    avoidStyleIds: [...avoidStyleIds].sort(),
    avoidAestheticTerms,
    avoidedStyleIdsViaAesthetic: [...avoidedStyleIdsViaAesthetic].sort(),
  };
}
