import type { CatalogRepository } from '../catalog/repository.js';
import { stableHashOf } from '../catalog/stable-hash.js';
import { text } from '../localization.js';
import { SERVER_VERSION } from '../server-info.js';
import { contrastRatio } from '../tokens/contrast.js';
import type { CatalogStyle, Lang } from '../types.js';
import { GUIDES } from './guides/index.js';
import { MH, MUST_HAVES, MUST_HAVE_CONDITIONS, PRODUCT_MUST_HAVES, ZONE_CRITERIA, ZONE_TEXT } from './must-haves.js';
import { GLOBAL_PATTERNS, T } from './patterns.js';
import { layoutWords, namedParts, type GlobalPatternId, type StyleGuideDef, type StyleLook, type StyleMood } from './types.js';

export const STRUCTURE_SCHEMA = 'webstylebook.structure.v2';

/** How a style looks. What goes where is never part of it; see layout.ts. */
export interface StyleGuideView {
  look: StyleLook;
  /** Generic page patterns this look is made of; the page audit does not report them for this style. */
  allowedPatterns: Array<{ patternId: GlobalPatternId; reason: string }>;
}

/** Enough to compare directions; the full look is on the style resource, which keeps a ten-candidate result readable. */
export interface StyleLookSummary {
  essence: string;
  /** The names of the feelings the style can have. */
  moods: string[];
  resourceUri: string;
}

const guideById = new Map(GUIDES.map((guide) => [guide.styleId, guide]));

export function hasStyleGuide(styleId: string): boolean {
  return guideById.has(styleId);
}

export function styleGuide(styleId: string): StyleGuideDef {
  const guide = guideById.get(styleId);
  if (!guide) throw new Error(`no look for style '${styleId}'`);
  return guide;
}

/** A style's risks in the catalog, without the ones about its page on the website ("dense flight data", "scroll transitions"). */
export function styleRisks(style: CatalogStyle): string[] {
  const parts = guideById.get(style.id)?.example.parts ?? []; // a catalog passed in by a caller may hold styles without a look
  return style.recommendationFacets.risks.filter((risk) => !namedParts(parts, risk).length && !layoutWords(risk).length);
}

/**
 * A style's catalog record without the prose about its page on the website ("A page tree on the left", "Drag a reel to
 * seek") and without its colors, which are the mood 'original' of compose_design_tokens. `look` and `moods`
 * say what the prose says about the style itself.
 */
export function catalogRecordView(style: CatalogStyle) {
  const {
    description: _description, summary: _summary, layout: _layout, motion: _motion, typography: _typography,
    visualProfile: _profile, constraints: _constraints, accent: _accent, palette: _palette, recommendationFacets, ...rest
  } = style;
  return { ...rest, recommendationFacets: { ...recommendationFacets, risks: styleRisks(style) } };
}

export function styleGuideView(styleId: string): StyleGuideView {
  const { look, allow } = styleGuide(styleId);
  return {
    look,
    allowedPatterns: (Object.entries(allow ?? {}) as Array<[GlobalPatternId, string]>).map(([patternId, reason]) => ({ patternId, reason })),
  };
}

export function styleLookSummary(styleId: string): StyleLookSummary {
  const { look, moods } = styleGuide(styleId);
  return { essence: look.essence, moods: moods.map(({ name }) => name), resourceUri: `webstylebook://styles/${styleId}` };
}

export const MOOD_NOTE = 'Take a mood, mix two, or make your own. Write your scene in two or three sentences: what fills the screen when the page opens, made of this product\'s own things, in what light, and how the words are part of it. Build it, then match the colors, and check principles last.';

/** The different feelings the style can have. */
export function styleMoods(styleId: string): readonly StyleMood[] {
  return styleGuide(styleId).moods;
}

/** Whether a ground is light or dark: black reads better on a light one. */
export function groundMode(ground: string): 'light' | 'dark' {
  return (contrastRatio('#000000', ground) ?? 0) >= (contrastRatio('#ffffff', ground) ?? 0) ? 'light' : 'dark';
}

/** Colors of the look that the tokens have no role for, with the website's value of each. */
export function styleVariables(styleId: string): Record<string, string> {
  return guideById.get(styleId)?.variables ?? {};
}

export interface BannedPatternCatalog {
  schema: typeof STRUCTURE_SCHEMA;
  rulesetHash: string;
  thresholds: typeof T;
  global: typeof GLOBAL_PATTERNS;
}

let rulesetHashMemo: string | null = null;

/**
 * v1: without a styleId, a global pattern is a shape observation that needs a task judgment, not a defect (#20 A).
 * v2: a must-have off the first screen is RISK unless its action is on the first screen (#20 C).
 * v3: a style says how things look, so a global pattern is a shape observation with a styleId too.
 * v4: a style forbids nothing, so no finding compares the page with its look.
 */
export const STRUCTURE_VERDICT_POLICY = 'claims-v4';

/**
 * Hash of what the audit reads: the patterns, thresholds, and must-haves. Detector code is not hashable data, so the server
 * version stands in for it: a detector change without a release does not change this hash.
 */
export function structureRulesetHash(): string {
  rulesetHashMemo ??= stableHashOf({
    schema: STRUCTURE_SCHEMA,
    serverVersion: SERVER_VERSION,
    // Bumped when the meaning of a result changes without a detector or wording change (#20: shape observations).
    verdictPolicy: STRUCTURE_VERDICT_POLICY,
    thresholds: T,
    global: GLOBAL_PATTERNS,
    guides: GUIDES.map(({ styleId, allow }) => ({ styleId, ...(allow ? { allow } : {}) })),
    mustHaves: { thresholds: MH, zones: { text: ZONE_TEXT, criteria: ZONE_CRITERIA }, items: MUST_HAVES, productTypes: PRODUCT_MUST_HAVES, conditions: MUST_HAVE_CONDITIONS },
  });
  return rulesetHashMemo;
}

export function bannedPatternCatalog(): BannedPatternCatalog {
  return { schema: STRUCTURE_SCHEMA, rulesetHash: structureRulesetHash(), thresholds: T, global: GLOBAL_PATTERNS };
}

export function structureManifest(repo: CatalogRepository) {
  return {
    schema: STRUCTURE_SCHEMA,
    rulesetHash: structureRulesetHash(),
    styles: GUIDES.length,
    moods: GUIDES.reduce((sum, guide) => sum + guide.moods.length, 0),
    globalBannedPatterns: GLOBAL_PATTERNS.length,
    mustHaves: MUST_HAVES.length,
    mustHaveProductTypes: PRODUCT_MUST_HAVES.length,
    catalogStyles: repo.allStyles().length,
  };
}
