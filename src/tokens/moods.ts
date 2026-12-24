import type { CatalogRepository } from '../catalog/repository.js';
import type { ColorRole, ResolvedVisualContract } from '../visual-canonical/types.js';
import { VISUAL_SCHEMA } from '../catalog/visual.js';
import { parseVisualColor } from '../visual-canonical/contrast.js';
import { groundMode, styleMoods, styleVariables } from '../structure/guidance.js';
import type { StyleMood } from '../structure/types.js';
import { TokenError, blend, type ComposeDesignTokensInput, type ModeColors } from './compile.js';
import { contrastRatio, normalizeHexColor } from './contrast.js';

/** The mood that stands for the website's own colors. */
export const ORIGINAL_MOOD = 'original';

type Colors = Partial<Record<ColorRole, string>>;

/** Every token color from a mood's few, or from the page's own where the call gives them. The other mode trades ground and words. */
function colorsOf(mood: StyleMood, own: Colors, status: Colors, mode?: 'light' | 'dark'): Colors {
  const clearest = (on: string, options: string[], under?: string) => options.reduce((best, one) => ((contrastRatio(one, on, under) ?? 0) > (contrastRatio(best, on, under) ?? 0) ? one : best));
  const { ground, words, mark = words } = mood.colors;
  const paper = own.canvas ?? ground;
  // A page that turns the ground from dark to light, or back, gets words that can be read on it.
  const ink = own.text ?? (own.canvas ? clearest(paper, [words, ground]) : words);
  const traded = mode !== undefined && mode !== groundMode(paper);
  const [canvas, text] = traded ? [ink, paper] : [paper, ink];
  const on = (fill: string) => clearest(fill, [canvas, text], canvas);
  const toward = (share: number) => blend(canvas, text, share);
  // Moved toward the words until it can be read on every surface of the page.
  const readable = (color: string, ratio = 4.5) => {
    const steps = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1].map((share) => blend(color, text, share));
    return steps.find((step) => (contrastRatio(step, toward(0.07)) ?? 0) >= ratio) ?? text;
  };
  const accent = own.accent ?? (traded ? readable(mark) : mark);
  const actionPrimary = own.actionPrimary ?? accent;
  const accentSecondary = own.accentSecondary ?? toward(0.09);
  return {
    accent, actionPrimary, accentSecondary, accentSecondaryText: on(accentSecondary),
    surface: toward(0.04), surfaceMuted: toward(0.025), surfaceRaised: toward(0.07),
    actionSecondary: toward(0.04), actionSecondaryText: text,
    textMuted: readable(toward(0.65)), textInverse: canvas, border: toward(0.22), borderStrong: readable(toward(0.5), 3),
    link: accent, focus: accent, accentText: on(accent), actionPrimaryText: on(actionPrimary),
    ...Object.fromEntries(Object.entries(status).map(([role, color]) => [role, readable(color)])),
    ...own, canvas, text,
  };
}

/** The mood a call works in: the one it names, else the first on a ground as light or dark as it asks for; undefined for the website's own colors. */
export function moodOf({ primaryStyleId, mood: id, colorMode }: Pick<ComposeDesignTokensInput, 'primaryStyleId' | 'mood' | 'colorMode'>): StyleMood | undefined {
  if (id === ORIGINAL_MOOD) return undefined;
  const moods = styleMoods(primaryStyleId);
  const mood = id === undefined ? moods.find((entry) => groundMode(entry.colors.ground) === colorMode) ?? moods[0] : moods.find((entry) => entry.id === id);
  if (!mood) throw new TokenError(`${primaryStyleId} has no mood '${id}'; it has ${[...moods.map((entry) => entry.id), ORIGINAL_MOOD].join(', ')}`);
  return mood;
}

/** What tools and resources pass on to composeDesignTokens: the colors of the mood, under any the call gives. */
export function withMood<T extends ComposeDesignTokensInput>(input: T, repo: CatalogRepository): T {
  if (!repo.getStyle(input.primaryStyleId)) return input; // composeDesignTokens says that the style is unknown
  const mood = moodOf(input);
  // Without a contract, light is the default mode, and a dark style's own colors would come back turned inside out.
  if (!mood) return input.secondaryStyleId === undefined ? { ...input, contract: input.contract ?? { schema: VISUAL_SCHEMA } } : input;
  const { secondaryStyleId, ...rest } = input;
  const second = secondaryStyleId === undefined ? undefined : repo.getStyle(secondaryStyleId)?.accent;
  if (secondaryStyleId !== undefined && second === undefined) throw new TokenError(`unknown secondary style '${secondaryStyleId}'`);
  const accent = input.accentOverride === undefined ? undefined : normalizeHexColor(input.accentOverride) ?? undefined;
  const { positive, caution, critical, info } = repo.getVisualContract(input.primaryStyleId).colors;
  const own = { ...(second !== undefined ? { accentSecondary: second } : {}), ...(accent !== undefined ? { accent } : {}), ...input.overrides?.colors };
  const colors = (mode?: 'light' | 'dark') => colorsOf(mood, own, { positive, caution, critical, info }, mode);
  // A ground the call names itself settles the mode.
  const mode = input.colorMode === 'both' ? undefined : own.canvas === undefined && input.colorMode ? input.colorMode : groundMode(own.canvas ?? mood.colors.ground);
  const modeColors: ModeColors = mode === undefined ? { light: colors('light'), dark: colors('dark') } : { [mode]: colors(mode) };
  return { ...rest, mood: mood.id, contract: input.contract ?? { schema: VISUAL_SCHEMA }, modeColors, ...(mode === undefined ? {} : { colorMode: mode }) } as T;
}

/** CSS variables the look uses beside the tokens, in the mood of the call or, without one, with the website's values. */
export function lookVariables(input: Pick<ComposeDesignTokensInput, 'primaryStyleId' | 'mood'>): Array<[string, string]> {
  const mood = input.mood === undefined ? undefined : moodOf(input);
  return Object.entries(mood ? mood.vars ?? {} : styleVariables(input.primaryStyleId));
}

/** Shadows drawn in a variable of the look name the variable, because its value changes with the mood. */
export function withLookVariables(contract: ResolvedVisualContract): ResolvedVisualContract {
  const variables = Object.entries(styleVariables(contract.styleId));
  const named = (shadow: string) => variables.reduce((text, [name, value]) => {
    const { r, g, b } = parseVisualColor(value)!;
    return text.replaceAll(value, `var(${name})`)
      .replace(new RegExp(`rgba\\(${r}, ${g}, ${b}, ([\\d.]+)\\)`, 'g'), (_, alpha) => `color-mix(in srgb, var(${name}) ${Math.round(Number(alpha) * 100)}%, transparent)`);
  }, shadow);
  const { sm, md, lg } = contract.shadows;
  return { ...contract, shadows: { sm: named(sm), md: named(md), lg: named(lg) } };
}

/**
 * The measured values of a style, as its resource serves them. The mood brings the colors, so there is no single set to
 * show; what the contract says about the website's own page (usage, color pairs, origins) stays out, because a style is a look.
 */
export function styleValues(contract: ResolvedVisualContract) {
  const { schema, styleId, revision, contentHash, mode, contentLocale, typography, spacing, borders, radii, shadows, motion } = withLookVariables(contract);
  return { schema, styleId, revision, contentHash, mode, contentLocale, typography, spacing, borders, radii, shadows, motion };
}
