import type { CatalogRepository } from '../catalog/repository.js';
import type { Lang, ProductType } from '../types.js';
import { text } from '../localization.js';
import { recommendDesignDirection } from '../recommendation/index.js';
import { fnv1a, unstatedFields } from '../recommendation/scoring.js';
import { normalizeContext } from '../recommendation/normalize-context.js';
import { PAGE_KIND_OF, type PageRole } from '../recommendation/page-roles.js';
import type { ProductContext, ResolvedContext } from '../recommendation/types.js';
import { MOOD_NOTE, groundMode, styleGuideView, styleMoods } from '../structure/guidance.js';
import { LAYOUT_FOR_KIND, LAYOUT_RULE } from '../structure/layout.js';
import type { StyleMood } from '../structure/types.js';
import { MUST_HAVE_CONDITIONS, productMustHaves, type MustHaveId } from '../structure/must-haves.js';
import { FONT_SCRIPT_COVERAGE } from '../visual-canonical/fontSources.js';
import { TYPE_PAIRINGS } from '../typography/pairings.js';
import { PRECONNECT, TYPE_PAIRINGS_URI, catalogFonts, firstFamily, loadingCode, mergeStylesheets } from '../typography/loading.js';
import { copyBrief } from './copy-brief.js';
import { PHOTO_PLANS, PHOTO_RULES, PHOTO_RULES_URI, SOFTWARE_PRODUCT_TYPES } from './photos.js';

/**
 * The entry tool for a new page or screen (2026-11-25 design-quality plan, 3.3 and 8). In the 0.16.0 runs, 7 of the
 * 26 sessions that called the server stopped after recommend_design_direction and 15 never received a font, a photo
 * plan or any copy guidance. One call now returns the direction, the chosen style's look, how to decide the layout, fonts with loading
 * code, the photo plan, a copy brief and the next calls, within START_UI_DESIGN_BUDGET_BYTES.
 */
export const START_UI_DESIGN_SCHEMA = 'webstylebook.start-ui-design.v2';
/** The whole tool result (text and structuredContent) stays under this; scripts/benchmark-visual.mjs checks it. */
export const START_UI_DESIGN_BUDGET_BYTES = 16 * 1024;

const DIRECTIONS = 3;
const ALTERNATIVE_FONTS = 2;

export interface StartUiDesignInput extends ProductContext {
  /** Build with this style instead of the top-ranked one. */
  styleId?: string;
}

export class StartUiDesignError extends Error {
  constructor(readonly kind: 'NO_COMPATIBLE_STYLE' | 'STYLE_NOT_FOUND', message: string, readonly rejectedCount = 0) {
    super(message);
  }
}

/** The product type whose main page this page is, or none when the product's must-haves describe another page. */
function pageProductType(ctx: ResolvedContext): ProductType | undefined {
  const role = ctx.pageRole?.value;
  if (!role) return ctx.productType.value;
  if (ctx.pageProductType) return ctx.pageProductType;
  return role === 'dashboard' || role === 'data-table' ? ctx.productType.value : undefined;
}

function authoredFonts(repo: CatalogRepository, styleId: string, locale: Lang) {
  const { roles, fonts } = repo.visualContracts.authored(styleId).typography;
  const stacks = { display: roles.display.fontFamily, body: roles.body.fontFamily, mono: roles.data.fontFamily };
  const script = locale === 'ko' ? 'hangul' : locale === 'ja' ? 'japanese' : undefined;
  const wanted = new Set<string>();
  for (const stack of Object.values(stacks)) {
    const families = stack.split(',').map((entry) => firstFamily(entry));
    wanted.add(families[0]!);
    const local = script ? families.find((family) => FONT_SCRIPT_COVERAGE[family]?.includes(script)) : undefined;
    if (local) wanted.add(local);
  }
  const urls = mergeStylesheets(fonts.filter((font) => font.source === 'external' && wanted.has(font.family) && font.stylesheetUrl).map((font) => font.stylesheetUrl!));
  return {
    display: firstFamily(stacks.display),
    body: firstFamily(stacks.body),
    head: urls.map((url) => `<link rel="stylesheet" href="${url}">`).join('\n'),
    css: `:root {\n${Object.entries(stacks).map(([role, stack]) => `  --font-${role}: ${stack};`).join('\n')}\n}`,
  };
}

function fontAlternatives(repo: CatalogRepository, styleId: string, ctx: ResolvedContext, locale: Lang) {
  const role = ctx.pageRole?.value;
  const rank = (pairing: (typeof TYPE_PAIRINGS)[number]) =>
    (role && pairing.pageRoles.includes(role) ? 2 : 0) + (pairing.productTypes.includes(ctx.productType.value) ? 1 : 0);
  const catalog = catalogFonts(repo);
  return TYPE_PAIRINGS
    .filter((pairing) => pairing.styleIds.includes(styleId))
    .map((pairing, order) => ({ pairing, order, score: rank(pairing) }))
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, ALTERNATIVE_FONTS)
    .map(({ pairing }) => {
      const { head, css } = loadingCode(pairing, locale, catalog);
      return { id: pairing.id, axis: pairing.axis, why: pairing.why[locale], head: head.split('\n').filter((line) => !PRECONNECT.includes(line)).join('\n'), css };
    });
}

function fontsBlock(repo: CatalogRepository, styleId: string, ctx: ResolvedContext, locale: Lang) {
  const authored = authoredFonts(repo, styleId, locale);
  const alternatives = fontAlternatives(repo, styleId, ctx, locale);
  const google = [authored.head, ...alternatives.map((alt) => alt.head)].some((head) => head.includes('https://fonts.googleapis.com/'));
  return {
    ...(google ? { preconnect: PRECONNECT.join('\n') } : {}),
    authored,
    alternatives,
    pairingsUri: `${TYPE_PAIRINGS_URI}/${styleId}?locale=${locale}`,
  };
}

/** The named condition that sets a must-have aside, so one secondhand bike does not get an invented size picker. */
function skipCondition(id: MustHaveId) {
  const condition = MUST_HAVE_CONDITIONS.find((def) => def.exempts.includes(id));
  return condition ? { skipIf: condition.id } : {};
}

function photoPlan(role: PageRole | undefined, productType: ProductType, locale: Lang) {
  const base = role ? PHOTO_PLANS[role] : undefined;
  if (!base) {
    return { use: false as const, reason: text({ en: 'No page role was given or found in the description; pass pageRole to get a photo plan.', ko: '페이지 역할이 없고 설명에서도 찾지 못했습니다. 사진 계획을 받으려면 pageRole을 주세요.', ja: 'ページの役割が指定されず、説明からも見つかりませんでした。写真の計画を受け取るには pageRole を指定してください。' }, locale) };
  }
  if (role === 'product-detail' && SOFTWARE_PRODUCT_TYPES.has(productType)) {
    return { use: false as const, reason: text({ en: 'A software product page shows the product screen, not a photo.', ko: '소프트웨어 제품 페이지는 사진 대신 제품 화면을 보여 줍니다.', ja: 'ソフトウェアの製品ページでは、写真ではなく製品の画面を見せます。' }, locale) };
  }
  if (!base.use) return { use: false as const, reason: base.reason[locale] };
  return {
    use: true as const,
    reason: base.reason[locale],
    slots: base.slots.map((slot) => ({
      slot: slot.slot, subject: slot.subject[locale], avoid: slot.avoid[locale], orientation: slot.orientation,
      minWidth: slot.minWidth, ...(slot.query ? { query: slot.query } : {}), crop: slot.crop, alt: slot.alt[locale], own: slot.own,
    })),
    // The credit and fallback rules every photo page needs; the licence terms, where to pick, what not to imply and the
    // markup rule are the same for every plan and live in the resource.
    credit: PHOTO_RULES.credit[locale],
    fallback: PHOTO_RULES.fallback[locale],
    rulesUri: `${PHOTO_RULES_URI}/${locale}`,
  };
}

function resultBytes(result: StartUiDesignResult): number {
  return Buffer.byteLength(JSON.stringify({ content: [{ type: 'text', text: renderStartUiDesign(result) }], structuredContent: result }));
}

/** A long brief adds assumptions and color-mode notes. Alternative fonts give way first, because pairingsUri lists them all. */
export function startUiDesign(input: StartUiDesignInput, repo: CatalogRepository): StartUiDesignResult {
  let result = buildStart(input, repo);
  while (result.fonts.alternatives.length && resultBytes(result) > START_UI_DESIGN_BUDGET_BYTES) {
    result = { ...result, fonts: { ...result.fonts, alternatives: result.fonts.alternatives.slice(0, -1) } };
  }
  return result;
}

/**
 * The moods with one mood and one of its scenes moved to the front, picked by the brief. Left to choose, agents took the
 * mood nearest to the cliche of the product and only its colors: seven luxury-watch pages in a row put the words on the
 * left and the watch on the right.
 */
function moodsFor(styleId: string, brief: string, wanted: Array<'light' | 'dark'>): StyleMood[] {
  const moods = styleMoods(styleId);
  const fitting = wanted.length === 1 ? moods.filter((mood) => groundMode(mood.colors.ground) === wanted[0]) : moods;
  const from = fitting.length ? fitting : moods;
  const pick = fnv1a(`${brief}\n${styleId}`);
  const first = from[pick % from.length]!;
  const [one, two] = first.scenes;
  return [{ ...first, scenes: Math.floor(pick / from.length) % 2 ? [two, one] : [one, two] }, ...moods.filter((mood) => mood !== first)];
}

function buildStart(input: StartUiDesignInput, repo: CatalogRepository) {
  const locale: Lang = input.locale ?? 'en';
  const { styleId: requested, ...context } = input;
  const ctx = normalizeContext(context, repo);
  const recommendation = recommendDesignDirection({ ...context, candidateLimit: DIRECTIONS }, repo);
  if (requested !== undefined && !repo.getStyle(requested)) throw new StartUiDesignError('STYLE_NOT_FOUND', `unknown style '${requested}'`);
  if (!recommendation.candidates.length && requested === undefined) {
    throw new StartUiDesignError('NO_COMPATIBLE_STYLE', 'No style satisfies all the hard constraints (every candidate was rejected).', recommendation.rejected.length);
  }
  const styleId = requested ?? recommendation.candidates[0]!.styleId;
  const style = repo.getStyle(styleId)!;
  const { look } = styleGuideView(styleId);
  const wanted = (['dark', 'light'] as const).filter((mode) => ctx.constraints.some(({ needs }) => needs.includes(`${mode}-mode`)));
  const moods = moodsFor(styleId, ctx.tieSeed, wanted);
  const resourceUri = `webstylebook://styles/${styleId}${locale === 'en' ? '' : `?locale=${locale}`}`;
  const role = ctx.pageRole?.value;
  const kind = role && PAGE_KIND_OF[role];
  const pageType = pageProductType(ctx);
  const mustHaves = pageType ? productMustHaves(pageType, pageType === ctx.productType.value ? ctx.productType.source : 'inferred', locale) : undefined;
  // An article about a shop reads like an article, so on a page people read its own type sets the voice.
  const product = ctx.productType.value;
  const types = kind === 'read' ? [pageType, product] : [product, pageType];
  const voiceTypes = [...new Set(types.filter((type) => type !== undefined))];
  const unstated = unstatedFields(ctx);

  return {
    schema: START_UI_DESIGN_SCHEMA,
    locale,
    page: {
      pageRole: ctx.pageRole ? { value: ctx.pageRole.value, source: ctx.pageRole.source } : null,
      productType: { value: ctx.productType.value, source: ctx.productType.source },
      density: ctx.density.value,
      usageFrequency: ctx.usageFrequency.value,
      assumptions: ctx.assumptions,
    },
    directions: recommendation.candidates.map((candidate) => ({
      styleId: candidate.styleId,
      name: text(repo.getStyle(candidate.styleId)!.name, locale),
      score: candidate.score,
    })),
    confidence: recommendation.confidence,
    tiedTop: recommendation.ranking?.tied ?? false,
    // What would separate tied directions; absent when nothing is tied or nothing is missing.
    ...(recommendation.ranking?.tied && unstated.length ? { toSeparate: unstated } : {}),
    style: {
      styleId,
      name: text(style.name, locale),
      chosen: requested === undefined ? 'top-ranked' : 'requested',
      resourceUri,
      look,
      moodNote: `The first mood and its first scene are picked for this page. ${MOOD_NOTE}`,
      moods,
    },
    layout: { rule: kind ? LAYOUT_FOR_KIND[kind] : LAYOUT_RULE },
    ...(mustHaves?.items.length ? {
      mustHaves: { productType: mustHaves.productType, page: mustHaves.page, items: mustHaves.items.map((item) => ({ name: item.name, zone: item.zone, ...skipCondition(item.id) })) },
    } : {}),
    fonts: fontsBlock(repo, styleId, ctx, locale),
    photos: photoPlan(role, ctx.productType.value, locale),
    copy: copyBrief(voiceTypes, role, locale),
    next: [
      { tool: 'compose_design_tokens', arguments: { primaryStyleId: styleId, format: 'css-variables', ...(wanted.length ? { colorMode: wanted.length > 1 ? 'both' : wanted[0]! } : {}), mood: moods[0]!.id, locale }, when: 'once the scene stands: pass its colors in overrides.colors to get the rest matched, type scale and spacing' },
      { tool: 'get_ui_state_plan', arguments: { surfaceId: '<a webstylebook://states/surfaces id>', styleId, locale }, when: 'for each surface that loads data or takes input' },
      { tool: 'audit_copy', arguments: { html: '<rendered HTML>', locale, productType: voiceTypes[0]! }, when: 'once, after you looked at the page at a phone and a desktop width and fixed what looked wrong' },
    ],
  };
}

export type StartUiDesignResult = ReturnType<typeof buildStart>;

const fence = (lang: string, body: string) => (body ? `\`\`\`${lang}\n${body}\n\`\`\`` : '');

/**
 * The text fallback for clients that read only content. Claude Code is reported to pass structuredContent to the model
 * instead of the text when both are present, so the full brief lives there; this keeps what a text-only client needs to
 * start (font code, photo slots, the copy watch list, the next calls) and points to the rest.
 */
export function renderStartUiDesign(result: StartUiDesignResult): string {
  const { page, style, layout, fonts, photos, copy } = result;
  const lines: string[] = [
    `# Start: ${style.name} (${style.styleId}) · ${page.pageRole?.value ?? 'page role unknown'} · ${page.productType.value}`,
    `Directions: ${result.directions.map((d, i) => `${i + 1}. ${d.styleId} ${d.score.toFixed(2)}`).join(' · ')} (confidence ${result.confidence}${result.tiedTop ? `, top tied${result.toSeparate ? `; pass ${result.toSeparate.join(', ')} to separate them` : ''}` : ''}). Full brief: structuredContent; style: ${style.resourceUri}`,
    `Look: ${style.look.essence}`,
    // The data has the note and the moods in full; both copies in full would leave no room for the alternative fonts.
    `Moods: ${style.moods.map(({ id }) => id).join(', ')}. First write and build a scene that fills the screen when the page opens, made of this product's own things, for example: ${style.moods[0]!.scenes[0]}`,
    `Layout: ${layout.rule}`,
    ...(result.mustHaves ? [`Must-haves (${result.mustHaves.productType}): ${result.mustHaves.items.map((item) => `${item.name} [${item.zone}]${'skipIf' in item ? ` (skip if ${item.skipIf})` : ''}`).join(', ')}`] : []),
    `Fonts: ${fonts.authored.display} / ${fonts.authored.body}; alternatives ${fonts.alternatives.map((alt) => `${alt.id} `).join('')}in ${fonts.pairingsUri}`,
    fence('html', [fonts.preconnect ?? '', fonts.authored.head].filter(Boolean).join('\n')), fence('css', fonts.authored.css),
    `Photos: ${photos.use ? 'yes' : 'no'}. ${photos.reason}`,
  ];
  if (photos.use) {
    for (const slot of photos.slots) lines.push(`- ${slot.slot}${slot.own ? ' (own photo)' : ''}: ${slot.subject}${slot.query && !slot.own ? ` Search: "${slot.query.unsplash}"` : ''}`);
    // A credit is owed for stock only; when every slot asks for the maker's own photo the rules URI is enough here.
    lines.push(`${photos.slots.every((slot) => slot.own) ? '' : `${photos.credit} `}Rules: ${photos.rulesUri}`);
  }
  if (copy.voice) lines.push(`Copy voice (${copy.voice.register ?? copy.voice.person}, ≤${copy.voice.maxWords} words): ${copy.voice.tone}`);
  lines.push(`Buttons: ${copy.rules.button}`, ...copy.watch.filter((entry) => 'verdict' in entry).map((entry) => `- Never ${entry.id}: "${entry.flagged}"`));
  lines.push('Next:', ...result.next.map((step, i) => `${i + 1}. ${step.tool} ${JSON.stringify(step.arguments)}`));
  return lines.filter(Boolean).join('\n');
}
