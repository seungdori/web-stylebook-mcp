import { groundMode, styleGuideView, styleMoods } from '../structure/guidance.js';
import type { DesignTokens, DesignTokenColor, Lang } from '../types.js';
import type { CatalogRepository } from '../catalog/repository.js';
import { composeContractTokens, type ServeContract } from './visual.js';
import { ORIGINAL_MOOD, lookVariables, moodOf, withLookVariables } from './moods.js';
import type { FontMetadata, ResolvedVisualContract, VisualContract, VisualOverrides, VisualRepair } from '../visual-canonical/types.js';
import { parseHex, luminanceOf, contrastRatio, checkContrast, compositeOver, normalizeHexColor, type Rgb } from './contrast.js';
import { tokenSetToDesignMd, type DesignMd, type DesignMdOptions } from './design-md.js';
import { serializeVisualJson } from '../visual-canonical/export.js';

export type TokenFormat = 'json' | 'css-variables' | 'tailwind' | 'typescript';

export interface ComposeDesignTokensInput {
  primaryStyleId: string;
  secondaryStyleId?: string;
  accentOverride?: string;
  format: TokenFormat | 'design-md';
  designMd?: DesignMdOptions;
  density?: 'comfortable' | 'compact';
  colorMode?: 'light' | 'dark' | 'both';
  locale?: Lang;
  /** Opt in to the full pinned specification. The MCP tool picks a mood when a call names neither. */
  contract?: { schema: string; contentHash?: string; revision?: string };
  overrides?: VisualOverrides;
  acceptedRepairs?: VisualRepair[];
  /** One of the style's moods, or 'original' for the website's own colors. Resolved by withMood. */
  mood?: string;
  /** What withMood resolved: every color of each mode asked for, the call's own among them. */
  modeColors?: ModeColors;
}

export type ModeColors = Partial<Record<'light' | 'dark', VisualOverrides['colors']>>;

export interface TokenSetResult {
  primaryStyleId: string;
  secondaryStyleId?: string;
  format: string;
  colorMode: 'light' | 'dark' | 'both';
  tokens: DesignTokens | { light: DesignTokens; dark: DesignTokens };
  /** The token file in the requested format. Absent for format json: the result carries that JSON as tokens and visualContract. */
  rendered?: string;
  warnings: string[];
  notes: string[];
  contract?: { schema: string; contractSchema: string; catalogVersion: string; contentHash: string; styleCount: number; provenance: { source: string; license: 'MIT' } };
  visualContract?: ResolvedVisualContract | { light: ResolvedVisualContract; dark: ResolvedVisualContract };
  /** The families the page must load, for a call that did not name a contract. */
  fonts?: FontMetadata[];
  repairProposals?: VisualRepair[] | { light: VisualRepair[]; dark: VisualRepair[] };
}

export interface ComposeDesignTokensResult extends TokenSetResult {
  /** How to build the primary style's surfaces, lettering and movement in CSS: what tokens cannot carry. */
  techniques: string[];
}

export interface DesignMdTokensResult extends DesignMd {
  primaryStyleId: string;
  secondaryStyleId?: string;
  colorMode: 'light' | 'dark' | 'both';
  warnings: string[];
  notes: string[];
}

export class TokenError extends Error {}

function toHex(rgb: Rgb): string {
  const h = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${h(rgb.r)}${h(rgb.g)}${h(rgb.b)}`;
}
function mix(a: Rgb, b: Rgb, t: number): string {
  return toHex({ r: a.r + (b.r - a.r) * t, g: a.g + (b.g - a.g) * t, b: a.b + (b.b - a.b) * t });
}
export function blend(a: string, b: string, t: number): string {
  const ra = parseHex(a); const rb = parseHex(b);
  if (!ra || !rb) return a;
  return mix(ra, rb, t);
}

type ContrastOn = (fg: string, bg?: string) => number;
/**
 * Contrast where these tokens place colors: on the canvas. A translucent background (an 8-digit
 * accentOverride) is measured as it shows on the canvas, never as its opaque RGB (#24).
 */
function contrastOn(canvas: string): ContrastOn {
  return (fg, bg = canvas) => {
    const ratio = contrastRatio(fg, bg, canvas);
    if (ratio === null) throw new Error(`canvas '${canvas}' must be opaque to measure contrast on it`);
    return ratio;
  };
}
function bestTextOn(bg: string, contrast: ContrastOn): string {
  // true black/white maximize contrast; #111 silently lost ~0.4 ratio and pushed
  // mid-tone accents (e.g. #ab6b49) below AA on the primary-action label.
  return contrast('#ffffff', bg) >= contrast('#000000', bg) ? '#ffffff' : '#000000';
}

const STATUS = {
  light: { positive: '#1a7f37', caution: '#9a6700', critical: '#cf222e', info: '#0969da' },
  dark: { positive: '#3fb950', caution: '#d29922', critical: '#f85149', info: '#58a6ff' },
};

function chromaOf(hex: string): number {
  const c = parseHex(hex);
  if (!c) return 0;
  return Math.max(c.r, c.g, c.b) - Math.min(c.r, c.g, c.b);
}

const NEUTRAL_CHROMA = 28; // <= this counts as "neutral enough" to be a page background
const GENERIC_SOFT_SHADOW = {
  sm: '0 1px 2px rgba(0,0,0,0.06)',
  md: '0 4px 12px rgba(0,0,0,0.10)',
  lg: '0 12px 32px rgba(0,0,0,0.16)',
};

/**
 * Whether a call without `contract` still takes the style's authored faces: styles whose type is their identity (editorial,
 * mono, or a serif display face). Family defaults are sans for most families, so they would erase that identity.
 */
function legacyUsesAuthoredFonts(style: { id: string; styleFamilyId?: string }, contract: VisualContract): boolean {
  if (style.styleFamilyId === 'editorial' || /editorial|mono/i.test(style.id)) return true;
  const { display, body } = contract.typography.roles;
  if (/\b(?:mono(?:space)?|courier)\b/i.test(`${display.fontFamily} ${body.fontFamily}`)) return true;
  const families = display.fontFamily.split(',').map((family) => family.trim().replace(/^['"]|['"]$/g, ''));
  // A serif generic at the end, or a first face named as a serif ("Instrument Serif" before an Inter fallback).
  return families.at(-1)!.toLowerCase() === 'serif' || /\bserif\b/i.test(families[0]!.replace(/\bsans[- ]serif\b/gi, ''));
}

function authoredShadows(contract: VisualContract, mode: 'light' | 'dark'): Record<string, string> {
  return { ...(contract.modes[mode]?.shadows ?? contract.shadows) };
}

function authoredFontFamilies(contract: VisualContract, mode: 'light' | 'dark') {
  const roles = (contract.modes[mode]?.typography ?? contract.typography).roles;
  return {
    displayFamily: roles.display.fontFamily,
    bodyFamily: roles.body.fontFamily,
    monoFamily: roles.data.fontFamily,
  };
}

// A usable canvas anchor must be low-chroma AND actually light (light mode) or dark
// (dark mode) — the lightest *available* neutral can still be near-black. If none
// qualifies, return null so the caller synthesizes a proper tinted-neutral.
function pickNeutralAnchor(palette: string[], want: 'light' | 'dark'): string | null {
  // only an opaque color can be the canvas every other color is measured on
  const neutrals = palette.filter((p) => parseHex(p)?.a === 1 && chromaOf(p) <= NEUTRAL_CHROMA);
  if (want === 'light') {
    const light = neutrals.filter((p) => luminanceOf(p) >= 0.45).sort((a, b) => luminanceOf(b) - luminanceOf(a));
    return light[0] ?? null;
  }
  const dark = neutrals.filter((p) => luminanceOf(p) <= 0.18).sort((a, b) => luminanceOf(a) - luminanceOf(b));
  return dark[0] ?? null;
}

function mostSaturated(palette: string[]): string {
  const valid = palette.filter((p) => parseHex(p));
  return valid.slice().sort((a, b) => chromaOf(b) - chromaOf(a))[0] ?? '#808080';
}

/** Shift accent toward black/white until it clears 3:1 on canvas; fall back to ink. */
function repairFocus(accent: string, canvas: string, ink: string, mode: 'light' | 'dark', contrast: ContrastOn): string {
  const target = parseHex(mode === 'light' ? '#000000' : '#ffffff')!;
  // start from the accent as it shows on the canvas; a translucent accent's raw RGB is not what users see
  const shown = compositeOver(accent, canvas);
  if (!shown) return ink;
  for (let t = 0.15; t <= 0.85; t += 0.15) {
    const shifted = mix(shown, target, t);
    if (contrast(shifted) >= 3) return shifted;
  }
  return ink;
}

// Build role-based colors that are USABLE, not just warned about (eval issue #1):
// synthesize a tinted-neutral canvas when the palette has no neutral anchor, guarantee
// AA body text, and repair the focus ring — returning the repaired values + a repair log.
function buildColor(palette: string[], accent: string, mode: 'light' | 'dark', secondaryAccent?: string): { color: DesignTokenColor; repairs: string[] } {
  const repairs: string[] = [];
  const valid = palette.filter((p) => parseHex(p));
  const tintSource = mostSaturated(valid.length ? valid : [accent]);

  let canvas = pickNeutralAnchor(valid, mode);
  if (!canvas) {
    canvas = mode === 'light' ? blend('#ffffff', tintSource, 0.04) : blend('#0b0b0c', tintSource, 0.06);
    repairs.push(`canvas synthesized as a tinted-neutral — palette had no low-chroma ${mode} anchor`);
  }

  const contrast = contrastOn(canvas);
  let ink = pickNeutralAnchor(valid, mode === 'light' ? 'dark' : 'light');
  if (!ink || contrast(ink) < 4.5) {
    if (ink && contrast(ink) < 4.5) repairs.push('text replaced with a neutral — palette text candidate failed AA on canvas');
    ink = mode === 'light' ? '#0a0a0b' : '#fafafa';
  }

  let focus = accent;
  if (contrast(accent) < 3) {
    focus = repairFocus(accent, canvas, ink, mode, contrast);
    repairs.push(`focus derived from ${focus === ink ? 'text ink' : 'a darkened/lightened accent'} — raw accent was <3:1 on canvas`);
  }

  const status = STATUS[mode];
  return {
    color: {
      canvas,
      surface: blend(canvas, ink, 0.03),
      surfaceRaised: blend(canvas, ink, mode === 'light' ? 0.05 : 0.1),
      surfaceMuted: blend(canvas, ink, 0.08),
      text: ink,
      textMuted: blend(ink, canvas, 0.32),
      textInverse: canvas,
      border: blend(canvas, ink, 0.22),       // >=22% — borders must be visibly visible
      borderStrong: blend(canvas, ink, 0.4),
      accent,
      accentText: bestTextOn(accent, contrast),
      ...(secondaryAccent ? { accentSecondary: secondaryAccent, accentSecondaryText: bestTextOn(secondaryAccent, contrast) } : {}),
      positive: status.positive,
      caution: status.caution,
      critical: status.critical,
      info: status.info,
      focus,
    },
    repairs,
  };
}

function buildTokens(
  repo: CatalogRepository, primaryId: string, mode: 'light' | 'dark', accent: string, density: 'comfortable' | 'compact' | undefined,
  secondaryAccent?: string,
): { tokens: DesignTokens; repairs: string[]; authoredFonts: boolean } {
  const style = repo.getStyle(primaryId);
  if (!style) throw new TokenError(`unknown style '${primaryId}'`);
  const family = style.styleFamilyId ? repo.getFamily(style.styleFamilyId) : undefined;
  const td = family?.tokenDefaults;
  const contract = repo.visualContracts.library.contracts[primaryId];
  const authoredFonts = contract !== undefined && legacyUsesAuthoredFonts(style, contract);

  const compact = density === 'compact';
  const { color, repairs } = buildColor(style.palette, accent, mode, secondaryAccent);
  const tokens: DesignTokens = {
    color,
    typography: {
      ...(authoredFonts && contract ? authoredFontFamilies(contract, mode) : {
        displayFamily: td?.typography.displayFamily ?? 'system-ui, sans-serif',
        bodyFamily: td?.typography.bodyFamily ?? 'system-ui, sans-serif',
        monoFamily: td?.typography.monoFamily ?? 'ui-monospace, monospace',
      }),
      scale: { xs: '0.75rem', sm: '0.875rem', base: '1rem', lg: '1.125rem', xl: '1.5rem', '2xl': '2rem', '3xl': '3rem' },
      lineHeight: { tight: 1.2, normal: 1.5, relaxed: 1.7 },
    },
    spacing: compact
      ? { '1': '4px', '2': '8px', '3': '12px', '4': '16px', '6': '20px', '8': '28px' }
      : { '1': '4px', '2': '8px', '3': '12px', '4': '16px', '6': '24px', '8': '32px' },
    radius: td?.radius ?? { sm: '4px', md: '8px', lg: '16px' },
    shadow: contract ? authoredShadows(contract, mode) : { ...GENERIC_SOFT_SHADOW },
    motion: td?.motion ?? { duration: '200ms', easing: 'cubic-bezier(0.4, 0, 0.2, 1)' },
    density: {
      ...(td?.density ?? { row: '40px', gutter: '20px' }),
      // An explicit user choice takes precedence over the family's row/gutter.
      // Omission preserves the style family's own density and any extra tokens.
      ...(density === undefined ? {} : compact ? { row: '32px', gutter: '12px' } : { row: '40px', gutter: '20px' }),
    },
  };
  return { tokens, repairs, authoredFonts };
}

function warningsFor(t: DesignTokens, mode: string, accentOverridden: boolean): { warnings: string[]; notes: string[] } {
  const warnings: string[] = [];
  const notes: string[] = [];
  const body = checkContrast(t.color.text, t.color.canvas, `body text (${mode})`, 4.5);
  if (body) warnings.push(body.message);
  // accent fills are measured on the canvas, the backdrop accentText was chosen on
  const acc = checkContrast(t.color.accentText, t.color.accent, `accent text (${mode})`, 4.5, t.color.canvas);
  if (acc) warnings.push(acc.message);
  if (t.color.accentSecondary && t.color.accentSecondaryText) {
    const sec = checkContrast(t.color.accentSecondaryText, t.color.accentSecondary, `accent-secondary text (${mode})`, 4.5, t.color.canvas);
    if (sec) warnings.push(sec.message);
  }
  const focus = checkContrast(t.color.focus, t.color.canvas, `focus ring (${mode})`, 3);
  if (focus) warnings.push(focus.message);
  // accent as a fill / icon / link on canvas needs >=3:1 for non-text UI; >=4.5 if used as text.
  const accentOnCanvas = checkContrast(t.color.accent, t.color.canvas, `accent on canvas (${mode})`, 3);
  if (accentOnCanvas) warnings.push(accentOnCanvas.message);
  else notes.push(`Accent on canvas passes for large fills/icons/borders (>=3:1); if you use the accent as TEXT, verify >=4.5:1 first.`);
  // The canvas is the only backdrop these tokens know; on any other one a translucent fill is unmeasured.
  for (const [name, fill] of [['accent', t.color.accent], ['accent-secondary', t.color.accentSecondary]] as const) {
    if (fill === undefined) continue;
    const alpha = parseHex(fill)?.a ?? 1;
    const shown = alpha < 1 ? compositeOver(fill, t.color.canvas) : null;
    if (shown) {
      warnings.push(`${name} (${mode}) ${fill} is not opaque (alpha ${Math.round(alpha * 1000) / 10}%): its contrast is measured as painted on canvas ${t.color.canvas}, where it shows as ${toHex(shown)}; on any other backdrop it is unknown — requires rendered contrast review.`);
    }
  }
  if (accentOverridden) notes.push(`Accent was overridden — verify accent/status color distinction and contrast in context.`);
  notes.push(`Status colors are accessible defaults, not brand-derived — confirm they fit the product.`);
  return { warnings, notes };
}

export function composeDesignTokens(input: ComposeDesignTokensInput & { format: 'design-md' }, repo: CatalogRepository, serve?: ServeContract): DesignMdTokensResult;
export function composeDesignTokens(input: ComposeDesignTokensInput & { format: TokenFormat }, repo: CatalogRepository, serve?: ServeContract): ComposeDesignTokensResult;
export function composeDesignTokens(input: ComposeDesignTokensInput, repo: CatalogRepository, serve?: ServeContract): ComposeDesignTokensResult | DesignMdTokensResult;
export function composeDesignTokens(input: ComposeDesignTokensInput, repo: CatalogRepository, serve?: ServeContract): ComposeDesignTokensResult | DesignMdTokensResult {
  if (input.designMd !== undefined && input.format !== 'design-md') throw new TokenError('designMd applies only to format "design-md"');
  if (input.format === 'design-md') {
    const set = composeTokenSet({ ...input, format: 'json' }, repo);
    return {
      ...tokenSetToDesignMd(set, input, repo),
      primaryStyleId: set.primaryStyleId,
      ...(set.secondaryStyleId ? { secondaryStyleId: set.secondaryStyleId } : {}),
      colorMode: set.colorMode,
      warnings: set.warnings,
      notes: set.notes,
    };
  }
  const set = composeTokenSet({ ...input, format: input.format }, repo, serve);
  return { ...set, techniques: styleGuideView(set.primaryStyleId).look.techniques };
}

function composeTokenSet(input: ComposeDesignTokensInput & { format: TokenFormat }, repo: CatalogRepository, serve: ServeContract = (contract) => contract): TokenSetResult {
  if (input.mood === undefined) return tokenSet(input, repo, serve);
  const mood = moodOf(input);
  const set = tokenSet(input, repo, mood ? (contract) => withLookVariables(serve(contract)) : serve);
  const variables = lookVariables(input).map(([name, value]) => `${name}: ${value}`);
  const native = mood && groundMode(input.overrides?.colors?.canvas ?? mood.colors.ground);
  const traded = (['light', 'dark'] as const).find((mode) => mode !== native && input.modeColors?.[mode]);
  const others = [...styleMoods(input.primaryStyleId).map(({ id }) => id), ORIGINAL_MOOD].filter((id) => id !== input.mood);
  return { ...set, notes: [
    ...set.notes,
    `Colors: mood ${input.mood}, with any you gave on top. ${traded ? `The ${traded} set trades its ground and words. ` : ''}Change them freely; other moods: ${others.join(', ')}.`,
    ...(variables.length ? [`The look also uses these CSS variables; define them on the page: ${variables.join('; ')}.`] : []),
  ] };
}

function tokenSet(input: ComposeDesignTokensInput & { format: TokenFormat }, repo: CatalogRepository, serve?: ServeContract): TokenSetResult {
  if (input.contract !== undefined) return composeContractTokens(input, repo, serve);
  if (input.overrides !== undefined || input.acceptedRepairs !== undefined) throw new TokenError('overrides and acceptedRepairs require contract.schema = webstylebook.visual.v1');
  const style = repo.getStyle(input.primaryStyleId);
  if (!style) throw new TokenError(`unknown style '${input.primaryStyleId}'`);
  if (input.secondaryStyleId && !repo.getStyle(input.secondaryStyleId)) {
    throw new TokenError(`unknown secondary style '${input.secondaryStyleId}'`);
  }
  // presence, not truthiness: '' must be rejected, not silently fall through to style.accent
  let accent: string;
  if (input.accentOverride !== undefined) {
    // one value for the output and the math: a bare hex gains its '#', an 8-digit alpha is kept (#24)
    const normalized = normalizeHexColor(input.accentOverride);
    if (normalized === null) throw new TokenError(`accentOverride '${input.accentOverride}' is not a valid hex color (use 3, 6 or 8 hex digits)`);
    accent = normalized;
  } else {
    accent = style.accent;
  }
  const density = input.density;
  const colorMode = input.colorMode ?? 'light';

  const secondaryStyle = input.secondaryStyleId ? repo.getStyle(input.secondaryStyleId) : undefined;
  const secondaryAccent = secondaryStyle?.accent;

  const allWarnings: string[] = [];
  const allNotes = new Set<string>();
  let tokens: ComposeDesignTokensResult['tokens'];
  if (secondaryStyle) allNotes.add(`Secondary overlay: accentSecondary = ${secondaryStyle.id}'s accent — apply it to secondary/role surfaces (forms, nav), not the primary action.`);
  // connect the facet-layer 'dark-only' assertion to the token output (round 5)
  if (colorMode !== 'dark' && style.recommendationFacets.risks.some((r) => r.toLowerCase().includes('dark-only'))) {
    allNotes.add(`${style.id} is a dark-only style; ${colorMode === 'both' ? 'the light' : 'these light'} tokens are a mechanical inversion and may not match the intended aesthetic — prefer the dark set or reconsider the style for a light surface.`);
  }

  let sampleBuilt: ReturnType<typeof buildTokens>;
  if (colorMode === 'both') {
    const light = buildTokens(repo, input.primaryStyleId, 'light', accent, density, secondaryAccent);
    const dark = buildTokens(repo, input.primaryStyleId, 'dark', accent, density, secondaryAccent);
    tokens = { light: light.tokens, dark: dark.tokens };
    sampleBuilt = light;
    for (const [m, built] of [['light', light], ['dark', dark]] as const) {
      const w = warningsFor(built.tokens, m, !!input.accentOverride);
      allWarnings.push(...w.warnings); w.notes.forEach((n) => allNotes.add(n));
      built.repairs.forEach((r) => allNotes.add(`Auto-repaired (${m}): ${r}`));
    }
  } else {
    const single = buildTokens(repo, input.primaryStyleId, colorMode, accent, density, secondaryAccent);
    tokens = single.tokens;
    sampleBuilt = single;
    const w = warningsFor(single.tokens, colorMode, !!input.accentOverride);
    allWarnings.push(...w.warnings); w.notes.forEach((n) => allNotes.add(n));
    single.repairs.forEach((r) => allNotes.add(`Auto-repaired: ${r}`));
  }
  if (sampleBuilt.authoredFonts) {
    allNotes.add(`Typography fonts are ${style.id}'s authored faces from the pinned visual contract, not ${style.styleFamilyId ?? 'family'} token defaults.`);
  } else {
    const sampleTokens = sampleBuilt.tokens;
    const fontStack = `${sampleTokens.typography.displayFamily} ${sampleTokens.typography.bodyFamily}`.toLowerCase();
    const typoIntent = style.typography.toLowerCase();
    // 'serif' as a positive type indicator: not 'sans-serif', not negated even with an
    // intervening adjective ('no classical serif', 'without any serif', 'anti-serif').
    const wantsSerif = /\bserif\b/.test(typoIntent)
      && !/sans-?\s?serif/.test(typoIntent)
      && !/\b(?:no|without|not|anti|never)\b[\w\s-]{0,24}?\bserif\b/.test(typoIntent);
    // strip the CSS generic 'sans-serif' before checking the stack for a real serif face
    const fontsNoSans = fontStack.replace(/sans-serif/g, ' ');
    const hasSerif = /\bserif\b|fraunces|georgia|sectra|tiempos|source serif|playfair|lora/.test(fontsNoSans);
    if (wantsSerif && !hasSerif) {
      allNotes.add(`Typography: ${style.id} is set in a serif face, but these are sans family defaults. Pass contract to get the style's own faces, or override display and body.`);
    } else {
      allNotes.add(`Typography fonts are ${style.styleFamilyId ?? 'default'}-family starting points, not the style's own faces. Pass contract to get those.`);
    }
  }

  return {
    primaryStyleId: input.primaryStyleId,
    ...(input.secondaryStyleId ? { secondaryStyleId: input.secondaryStyleId } : {}),
    format: input.format,
    colorMode,
    tokens,
    ...(input.format === 'json' ? {} : { rendered: render(input.format, tokens, colorMode) }),
    warnings: allWarnings,
    notes: [...allNotes],
  };
}

function flatten(t: DesignTokens): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(t.color)) out[`color-${k}`] = String(v);
  out['font-display'] = t.typography.displayFamily;
  out['font-body'] = t.typography.bodyFamily;
  out['font-mono'] = t.typography.monoFamily;
  for (const [k, v] of Object.entries(t.typography.scale)) out[`text-${k}`] = v;
  for (const [k, v] of Object.entries(t.typography.lineHeight)) out[`line-height-${k}`] = String(v);
  for (const [k, v] of Object.entries(t.spacing)) out[`space-${k}`] = v;
  for (const [k, v] of Object.entries(t.radius)) out[`radius-${k}`] = v;
  for (const [k, v] of Object.entries(t.shadow)) out[`shadow-${k}`] = v;
  for (const [k, v] of Object.entries(t.motion)) out[`motion-${k}`] = v;
  for (const [k, v] of Object.entries(t.density)) out[`density-${k}`] = v;
  return out;
}

function cssBlock(selector: string, vars: Record<string, string>): string {
  const lines = Object.entries(vars).map(([k, v]) => `  --${k}: ${v};`).join('\n');
  return `${selector} {\n${lines}\n}`;
}

function render(format: TokenFormat, tokens: ComposeDesignTokensResult['tokens'], mode: string): string {
  const isBoth = 'light' in tokens && 'dark' in tokens;
  if (format === 'json') return JSON.stringify(tokens, null, 2);

  if (format === 'css-variables') {
    if (isBoth) {
      const { light, dark } = tokens as { light: DesignTokens; dark: DesignTokens };
      return [
        cssBlock(':root', flatten(light)),
        cssBlock('[data-theme="dark"]', flatten(dark)),
        `@media (prefers-color-scheme: dark) {\n${cssBlock('  :root:not([data-theme="light"])', flatten(dark))}\n}`,
      ].join('\n\n');
    }
    return cssBlock(':root', flatten(tokens as DesignTokens));
  }

  if (format === 'typescript') {
    return `// Web Stylebook tokens (${mode})\nexport const tokens = ${JSON.stringify(tokens, null, 2)} as const;\n`;
  }

  const themeOf = (t: DesignTokens) => ({
    colors: t.color,
    fontFamily: { display: [t.typography.displayFamily], body: [t.typography.bodyFamily], mono: [t.typography.monoFamily] },
    fontSize: t.typography.scale,
    lineHeight: t.typography.lineHeight,
    spacing: t.spacing,
    borderRadius: t.radius,
    boxShadow: t.shadow,
    transitionDuration: { DEFAULT: t.motion.duration },
    transitionTimingFunction: { DEFAULT: t.motion.easing },
    // Retain all source metadata, including fields without native Tailwind utilities.
    motion: t.motion,
    density: t.density,
  });
  if (isBoth) {
    const { light, dark } = tokens as { light: DesignTokens; dark: DesignTokens };
    // Keep the existing theme export for consumers of colors.light/colors.dark.
    // Full per-mode projections also preserve any mode-specific non-color values.
    const both = { ...themeOf(light), colors: { light: light.color, dark: dark.color } };
    const themes = { light: themeOf(light), dark: themeOf(dark) };
    return `// Tailwind theme.extend — colors.light / colors.dark for both modes\nexport const theme = ${JSON.stringify(both, null, 2)};\n\n// Complete per-mode themes; motion and density retain source metadata.\nexport const themes = ${JSON.stringify(themes, null, 2)};\n`;
  }
  return `// Tailwind theme.extend (framework-version agnostic)\nexport const theme = ${JSON.stringify(themeOf(tokens as DesignTokens), null, 2)};\n`;
}

/** The token file text for the text channel: rendered, or for format json the JSON the result already carries. */
export function tokenFileText(r: TokenSetResult): string {
  if (r.rendered !== undefined) return r.rendered;
  return r.visualContract ? serializeVisualJson(r.visualContract, 0) : JSON.stringify(r.tokens, null, 2);
}
