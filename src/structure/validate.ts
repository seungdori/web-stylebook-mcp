import type { CatalogRepository } from '../catalog/repository.js';
import { LANGS, type CatalogStyle, type LocalizedText } from '../types.js';
import type { MustHaveDef, ProductMustHaveDef } from './must-haves.js';
import { contrastRatio } from '../tokens/contrast.js';
import { contentWords, jaccard, shingles } from './similarity.js';
import { GLOBAL_PATTERN_IDS, layoutWords, namedParts, type StyleGuideDef, type StyleLook } from './types.js';

/** Above these overlaps two styles' looks count as copy-paste. */
export const DUPLICATE_LIMITS = {
  guidePhrase: 0.12,
  guideVocabulary: 0.6,
  fieldPhrase: 0.3,
  // Short fields share their technical words (rem, tracking, uppercase, tabular), so only a near-copy passes this.
  fieldVocabulary: 0.8,
} as const;

/** start_ui_design sends the look twice, as text and as data, within its 16 KiB budget. */
export const LOOK_MAX_CHARS = 2400;

const LOOK_LINES = ['essence', 'color', 'type', 'surface', 'shape', 'space', 'motion', 'imagery'] as const;

/** Every string of the look, one entry per line of guidance. */
export function lookText(look: StyleLook): string[] {
  return [...LOOK_LINES.map((key) => look[key]), ...look.techniques];
}

/** Every string of the guide that reaches a caller. */
function servedText(guide: StyleGuideDef): string {
  return [...lookText(guide.look), ...Object.values(guide.allow ?? {}), ...guide.moods.map(({ name, feel, scenes }) => `${name}. ${feel} ${scenes.join(' ')}`)].join(' ');
}

/** The placement words in the text a caller gets. */
export function placementWords(guide: StyleGuideDef): string[] {
  return layoutWords(servedText(guide));
}

/** The example's parts that the guide still names. */
export function carriedParts(guide: StyleGuideDef): string[] {
  return namedParts(guide.example.parts, servedText(guide));
}

function lookErrors(look: StyleLook): string[] {
  const errors: string[] = [];
  for (const key of LOOK_LINES) if ((look[key] ?? '').trim().length < 20) errors.push(`look.${key} is missing or too thin`);
  if (look.techniques.length < 3 || look.techniques.length > 5) errors.push('the look needs 3-5 techniques');
  if (look.techniques.some((line) => line.trim().length < 30 || !/\d/.test(line))) errors.push('a technique needs values to build from');
  const size = lookText(look).join(' ').length;
  if (size > LOOK_MAX_CHARS) errors.push(`the look has ${size} characters; the limit is ${LOOK_MAX_CHARS}`);
  return errors;
}

function moodErrors({ moods, variables = {} }: StyleGuideDef): string[] {
  const errors: string[] = [];
  if (moods.length < 5) errors.push('a style needs at least 5 moods, so that pages in it can feel different');
  for (const key of ['id', 'name'] as const) if (new Set(moods.map((mood) => mood[key].toLowerCase())).size !== moods.length) errors.push(`two moods share a ${key}`);
  for (const { id, feel, scenes, colors, vars = {} } of moods) {
    if (feel.trim().length < 60) errors.push(`mood '${id}' does not say how it feels`);
    if (scenes.length !== 2 || scenes.some((scene) => scene.trim().length < 60)) errors.push(`mood '${id}' needs two scenes that can be seen`);
    if (contrastRatio(colors.words, colors.ground)! < 7) errors.push(`mood '${id}': the words are hard to read on the ground`);
    if (colors.mark && contrastRatio(colors.mark, colors.ground)! < 4.5) errors.push(`mood '${id}': the mark is hard to see on the ground`);
    if (Object.keys(vars).sort().join() !== Object.keys(variables).sort().join()) errors.push(`mood '${id}' does not give the style's CSS variables`);
  }
  return errors;
}

function nameTokens(style: CatalogStyle | undefined, id: string): string[] {
  return [...id.split('-'), ...(style?.name.en.toLowerCase().match(/[a-z0-9]+/g) ?? [])];
}

/** Problems in the authored looks; an empty list means every catalog style is covered and grounded. */
export function validateStyleGuides(guides: readonly StyleGuideDef[], repo: CatalogRepository, requireAll = true): string[] {
  const errors: string[] = [];
  const seenStyles = new Set<string>();
  for (const guide of guides) {
    const at = `style ${guide.styleId}`;
    const style = repo.getStyle(guide.styleId);
    if (!style) errors.push(`${at}: unknown catalog style`);
    if (seenStyles.has(guide.styleId)) errors.push(`${at}: duplicate guide`);
    seenStyles.add(guide.styleId);
    if (guide.example.subject.trim().length < 12 || guide.example.parts.length < 4) errors.push(`${at}: the example needs its subject and at least 4 parts`);
    for (const part of carriedParts(guide)) errors.push(`${at}: the guide names '${part}', which belongs to the website's own page`);
    const placement = placementWords(guide);
    if (placement.length) errors.push(`${at}: the guide places things on a page (${placement.join(', ')}); a style says how things appear, not where they go`);
    for (const message of [...lookErrors(guide.look), ...moodErrors(guide)]) errors.push(`${at}: ${message}`);
    for (const [pattern, reason] of Object.entries(guide.allow ?? {})) {
      if (!(GLOBAL_PATTERN_IDS as readonly string[]).includes(pattern)) errors.push(`${at}: allow names unknown pattern ${pattern}`);
      if (!reason || reason.trim().length < 20) errors.push(`${at}: allow ${pattern} needs a reason`);
    }
  }
  if (requireAll) {
    for (const style of repo.allStyles()) {
      if (!seenStyles.has(style.id)) errors.push(`style ${style.id}: catalog style has no look`);
    }
  }
  errors.push(...duplicateLooks(guides, repo));
  return errors;
}

/** Content words of one text with its own style's name words removed, plus the trigram set and counts derived from them. */
interface Prepared {
  words: string[];
  wordSet: Set<string>;
  trigrams: Set<string>;
  counts: Map<string, number>;
}

interface GuideWords {
  names: string[];
  all: Prepared;
  fields: Record<(typeof LOOK_LINES)[number] | 'techniques', Prepared>;
}

function prepare(text: string, names: ReadonlySet<string>): Prepared {
  const words = contentWords(text, names);
  const counts = new Map<string, number>();
  for (const word of words) counts.set(word, (counts.get(word) ?? 0) + 1);
  return { words, wordSet: new Set(words), trigrams: shingles(words, 3), counts };
}

function wordsOf(guide: StyleGuideDef, repo: CatalogRepository): GuideWords {
  const { look } = guide;
  const names = nameTokens(repo.getStyle(guide.styleId), guide.styleId);
  const own = new Set(names);
  const lines = Object.fromEntries(LOOK_LINES.map((key) => [key, prepare(look[key], own)])) as Record<(typeof LOOK_LINES)[number], Prepared>;
  return {
    names,
    all: prepare(lookText(look).join(' '), own),
    fields: { ...lines, techniques: prepare(look.techniques.join(' '), own) },
  };
}

/** Trigrams of a prepared text once the other style's name words are also removed. */
function trigramsWithout(text: Prepared, otherNames: readonly string[]): Set<string> {
  if (!otherNames.some((name) => text.wordSet.has(name))) return text.trigrams;
  const ignore = new Set(otherNames);
  return shingles(text.words.filter((word) => !ignore.has(word)), 3);
}

function cosineWithout(a: Prepared, b: Prepared, ignore: ReadonlySet<string>): number {
  let dot = 0; let na = 0; let nb = 0;
  for (const [word, n] of a.counts) {
    if (ignore.has(word)) continue;
    na += n * n;
    dot += n * (b.counts.get(word) ?? 0);
  }
  for (const [word, n] of b.counts) if (!ignore.has(word)) nb += n * n;
  return na && nb ? dot / Math.sqrt(na * nb) : 0;
}

/** Pairs of styles whose look, or any single line of it, is near-identical. */
export function duplicateLooks(guides: readonly StyleGuideDef[], repo: CatalogRepository): string[] {
  const errors: string[] = [];
  const words = guides.map((guide) => wordsOf(guide, repo));
  const overlap = (x: Prepared, y: Prepared, xNames: readonly string[], yNames: readonly string[]) =>
    jaccard(trigramsWithout(x, yNames), trigramsWithout(y, xNames));
  for (let i = 0; i < guides.length; i++) {
    for (let j = i + 1; j < guides.length; j++) {
      const a = words[i]!; const b = words[j]!;
      // Both styles' own name words are dropped, so a copy that only swaps the style name still matches.
      const pair = `${guides[i]!.styleId} / ${guides[j]!.styleId}`;
      const whole = overlap(a.all, b.all, a.names, b.names);
      const vocabulary = cosineWithout(a.all, b.all, new Set([...a.names, ...b.names]));
      if (whole > DUPLICATE_LIMITS.guidePhrase) errors.push(`style ${pair}: the look shares ${whole.toFixed(2)} of its phrasing`);
      if (vocabulary > DUPLICATE_LIMITS.guideVocabulary) errors.push(`style ${pair}: the look's vocabulary overlaps ${vocabulary.toFixed(2)}`);
      const names = new Set([...a.names, ...b.names]);
      for (const field of Object.keys(a.fields) as Array<keyof GuideWords['fields']>) {
        const shared = overlap(a.fields[field], b.fields[field], a.names, b.names);
        if (shared > DUPLICATE_LIMITS.fieldPhrase) errors.push(`style ${pair}: ${field} shares ${shared.toFixed(2)} of its phrasing`);
        const reused = cosineWithout(a.fields[field], b.fields[field], names);
        if (reused > DUPLICATE_LIMITS.fieldVocabulary) errors.push(`style ${pair}: ${field} vocabulary overlaps ${reused.toFixed(2)}`);
      }
    }
  }
  return errors;
}

/**
 * Every catalog product archetype has a must-have list, every list names known must-haves once each, and every
 * must-have is used and fully localized.
 */
export function validateMustHaves(
  defs: readonly MustHaveDef[], products: readonly ProductMustHaveDef[], repo: CatalogRepository,
): string[] {
  const errors: string[] = [];
  const complete = (value: LocalizedText) => LANGS.every((lang) => value[lang]?.trim());
  const ids = new Set<string>();
  for (const def of defs) {
    if (ids.has(def.id)) errors.push(`duplicate must-have ${def.id}`);
    ids.add(def.id);
    if (!complete(def.name) || !complete(def.build)) errors.push(`must-have ${def.id} is not locale-complete`);
    if (!def.criteria.length) errors.push(`must-have ${def.id} has no detection criteria`);
  }
  const used = new Set<string>();
  const seen = new Set<string>();
  for (const entry of products) {
    if (seen.has(entry.productType)) errors.push(`duplicate must-have list for ${entry.productType}`);
    seen.add(entry.productType);
    if (!repo.getProduct(entry.productType)) errors.push(`must-have list for unknown product ${entry.productType}`);
    if (!complete(entry.page)) errors.push(`must-have list for ${entry.productType} page is not locale-complete`);
    if (!entry.items.length) errors.push(`must-have list for ${entry.productType} is empty`);
    const local = new Set<string>();
    for (const item of entry.items) {
      if (!ids.has(item.id)) errors.push(`${entry.productType} -> unknown must-have ${item.id}`);
      if (local.has(item.id)) errors.push(`${entry.productType} lists must-have ${item.id} twice`);
      local.add(item.id);
      used.add(item.id);
      if (!complete(item.why)) errors.push(`${entry.productType}/${item.id} why is not locale-complete`);
    }
  }
  for (const product of repo.data.productArchetypes) {
    if (!seen.has(product.id)) errors.push(`product ${product.id} has no must-have list`);
  }
  for (const id of ids) if (!used.has(id)) errors.push(`must-have ${id} is not used by any product type`);
  return errors;
}
