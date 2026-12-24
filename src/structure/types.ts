import type { LocalizedText } from '../types.js';

export const GLOBAL_PATTERN_IDS = [
  'gradient-blob-hero',
  'centered-stack-hero',
  'stock-photo-hero',
  'logo-strip',
  'trusted-by-band',
  'icon-feature-grid',
  'testimonial-carousel',
  'closing-cta-banner',
  'generic-saas-skeleton',
] as const;
export type GlobalPatternId = (typeof GLOBAL_PATTERN_IDS)[number];

/** What the style's own page on the website is about. A page built with the style is about something else. */
export interface GuideExample {
  subject: string;
  /** Words for things only that subject has. Validation keeps them out of the look. */
  parts: string[];
}

/**
 * How things appear in a style: its material, light, type and temperament, the same whether the page is a shop, a
 * settings screen or an article. A line names no device of the style's page on the website (a dial, a board, a ring of
 * ticks): until 2026-12-25 the looks did, and a pottery page in zen-minimalism came out as the website's tea bowl with
 * its ring. The page itself (what leads, which parts it has, their order and places) comes from the product; see layout.ts.
 */
export interface StyleLook {
  essence: string;
  color: string;
  type: string;
  surface: string;
  shape: string;
  space: string;
  motion: string;
  imagery: string;
  /** How to make the material in CSS or SVG, with values. */
  techniques: string[];
}

/**
 * One feeling the style can have: its materials, light, pictures and colours. The style stays the same; the mood is what
 * makes two pages in it feel like different places.
 */
export interface StyleMood {
  id: string;
  name: string;
  feel: string;
  /** Two things one could see on opening a page in this mood. Examples to write the page's own scene from. */
  scenes: [string, string];
  /** A few colours to start from. The tokens fill in the rest; see tokens/moods.ts. */
  colors: { ground: string; words: string; mark?: string };
  /** The style's CSS variables in this mood. */
  vars?: Record<`--${string}`, string>;
}

export interface StyleGuideDef {
  styleId: string;
  example: GuideExample;
  look: StyleLook;
  /** Different feelings this style can have. The website's own colours are the mood 'original' of the tokens. */
  moods: StyleMood[];
  /** CSS variables for colours the tokens have no role for, with the website's value of each. */
  variables?: Record<`--${string}`, string>;
  /** Generic page patterns that this look is made of, with the reason. */
  allow?: Partial<Record<GlobalPatternId, string>>;
}

/** The parts, as whole words in singular or plural, that a text names. */
export function namedParts(parts: string[], text: string): string[] {
  return parts.filter((part) => new RegExp(`\\b${part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:s|es)?\\b`, 'i').test(text));
}

export interface CriterionDef {
  id: string;
  text: string;
}

export interface GlobalPatternDef {
  id: GlobalPatternId;
  severity: 'major' | 'minor';
  scope: 'opening' | 'section' | 'page';
  name: LocalizedText;
  description: LocalizedText;
  replace: LocalizedText;
  antiPatternIds: string[];
  auditCheckIds: string[];
  criteria: CriterionDef[];
  /** A finding of any listed pattern on the same element replaces this one. */
  supersededBy?: GlobalPatternId[];
}

/** Words that place things on a page. A look that needs one of them describes a layout. */
const PLACEMENT = /\b(?:hero|header|footer|sidebar|nav(?:igation)? bar|top bar|bottom bar|first (?:screen|view)|opening (?:screen|view)|above the fold|below the fold|sections?|columns?|sticky|scroll(?:s|ing|ed)?|full-?bleed|viewport|landing page|\d+(?:\.\d+)?(?:vw|vh|svh|dvh|lvh))\b/gi;

export function layoutWords(text: string): string[] {
  return [...new Set((text.match(PLACEMENT) ?? []).map((word) => word.toLowerCase()))];
}
