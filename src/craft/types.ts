import type { UxMeasurement } from '../ux/types.js';

/** What the craft probe returns for one rendered viewport (webstylebook://craft/probe.js). */
export const CRAFT_MEASURE_SCHEMA = 'webstylebook.craft-measure.v1';

export type CraftScript = 'latin' | 'hangul' | 'kana' | 'han' | 'mixed' | 'other';
export type CraftRole = 'heading' | 'body' | 'label';

/** One group of text elements that render alike (size, weight, face, spacing, script, role). */
export interface CraftTextStyle {
  /** Font size, px. */
  size: number;
  weight: number;
  italic?: boolean;
  /** First family of the font-family stack. */
  family: string;
  /** letter-spacing ÷ font size (em). */
  ls: number;
  /** line-height ÷ font size; for `normal`, the measured line pitch when the group has a multi-line block, else null. */
  lh: number | null;
  caps: boolean;
  mono: boolean;
  script: CraftScript;
  role: CraftRole;
  /** Elements in the group, and their own characters. */
  count: number;
  chars: number;
  /** Blocks of this group that wrap onto two or more lines. */
  multiLine: number;
  sample: string;
}

/** The face that actually draws one script for one family stack, with its weights. */
export interface CraftFaceUse {
  script: 'latin' | 'hangul' | 'kana';
  face: string;
  /** No @font-face rule loads it: an installed or generic face. */
  system: boolean;
  /** A default platform face (Arial, Helvetica, Segoe UI, Apple SD Gothic Neo, Malgun Gothic, Hiragino…) or a generic family. */
  defaultFace: boolean;
  /** Weights the page sets on text this face draws. */
  weights: number[];
  /** Weights the loaded @font-face rules provide; absent for system faces. */
  available?: number[];
  /** Weights or styles the browser has to synthesize, such as "700" or "italic". */
  synthesized: string[];
  roles: CraftRole[];
  chars: number;
}

/** Latin and CJK faces that share text, measured on a canvas at the same size. */
export interface CraftScriptPair {
  latin: string;
  cjk: string;
  script: 'hangul' | 'kana';
  weight: number;
  /** CJK glyph ink height ÷ Latin cap height. */
  heightRatio: number;
  /** CJK vertical stem ÷ Latin stem; null when no glyph with a clear stem was available. */
  stemRatio: number | null;
  sample: string;
}

export interface CraftLineFinding {
  /** mid-word: a Korean word split across lines; short-last: a short paragraph ending on one word; heading-last: a heading's short last line. */
  kind: 'mid-word' | 'short-last' | 'heading-last';
  sel: string;
  /** The end of one line and the start of the next, or the stranded last line. */
  text: string;
  lines: number;
  heading: boolean;
  /** Last line width ÷ the widest line of the block (short-last, heading-last). */
  share?: number;
  /** Words on the last line; CJK text without spaces counts its characters. */
  words?: number;
  /** heading-last: what the heading lacks: "text-wrap: balance"; on Korean "word-break: keep-all"; on Japanese or Chinese without <wbr>, "word-break: auto-phrase". */
  missing?: string[];
}

export interface CraftCollision {
  sel: string;
  /** How far the ink of two adjacent lines overlaps vertically where they also overlap horizontally, px. */
  overlap: number;
  size: number;
}

export interface CraftHueGroup {
  /** OKLCH hue, degrees. */
  hue: number;
  /** Share of the page area painted in this hue (backgrounds and fills, images excluded). */
  area: number;
  /** Share of the page's characters set in this hue. */
  text: number;
  /** Every use sits inside an error, warning, success or alert element. */
  status: boolean;
  where: string[];
}

/** Probe 4: the theme the page was drawn in, for the opt-in themes checks of audit_rendered_checks. */
export interface CraftTheme {
  /** matchMedia('(prefers-color-scheme: dark)') when the probe ran: the host's emulation or the system setting. */
  prefersDark: boolean;
  /** matchMedia('(forced-colors: active)'): a forced-colors (high contrast) render. */
  forcedColors: boolean;
  /** The root element's computed color-scheme, such as "normal", "light dark" or "dark". */
  colorScheme: string;
  /** Share of the painted area (images left out) on a dark background: relative luminance under 0.179, where white text has more contrast than black. */
  dark: number;
}

export interface CraftMeasurement {
  schema: typeof CRAFT_MEASURE_SCHEMA;
  probeVersion: string;
  /** Set by the host when it knows them; the probe leaves them out. */
  targetId?: string;
  url?: string;
  viewport: { width: number; height: number };
  lang: string;
  /** document.fonts had finished loading when the probe measured. */
  fontsReady: boolean;
  /**
   * overflowX: how far the page scrolls sideways, px. overflowBy (probe 3): up to three elements that stick out past the
   * viewport from a parent that fits, farthest first. hiddenChars: characters of text the probe skipped as invisible
   * (opacity under 0.05), such as reveal-on-scroll content.
   */
  page: { width: number; height: number; overflowX: number; overflowBy?: Array<{ sel: string; px: number }>; inset: number | null; hiddenChars?: number };
  styles: CraftTextStyle[];
  faces: CraftFaceUse[];
  scriptPairs: CraftScriptPair[];
  lines: CraftLineFinding[];
  collisions: CraftCollision[];
  color: { neutral: number; image: number; hues: CraftHueGroup[] };
  /** Probe 4 and later. */
  theme?: CraftTheme;
  /** [px, uses], most used first. */
  spacing: Array<[number, number]>;
  icons: Array<{ mode: 'stroke' | 'fill' | 'mixed' | 'img'; size: number; stroke: number | null; count: number; sample: string }>;
  images: Array<{ treatment: string; count: number; sample: string }>;
  figures: Array<{ sel: string; fonts: string[]; hues: number[] }>;
  decorations: Array<{ sel: string; w: number; h: number; kind: 'aria-hidden' | 'empty-alt' | 'presentation' | 'background' }>;
  /** Parts the probe could not finish, for example a cap reached. */
  limits: string[];
  /** Probe 2 and later: what the page offers to act on, for audit_rendered_ux; probe 3 adds contrast and focus for audit_rendered_checks. */
  ux?: UxMeasurement;
}
