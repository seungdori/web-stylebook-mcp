import { z } from 'zod';
import { CRAFT_MEASURE_SCHEMA } from './types.js';
import { zUxMeasurement } from '../ux/schema.js';

/** Input bounds for one probe measurement: the probe's own caps with headroom, so a hand-edited one cannot grow without limit. */
const num = z.number().finite();
const sel = z.string().max(300);
const role = z.enum(['heading', 'body', 'label']);
const script = z.enum(['latin', 'hangul', 'kana', 'han', 'mixed', 'other']);

export const zCraftMeasurement = z.object({
  schema: z.literal(CRAFT_MEASURE_SCHEMA),
  probeVersion: z.string().max(16),
  targetId: z.string().trim().min(1).max(160).optional(),
  url: z.string().max(2000).optional(),
  viewport: z.object({ width: num.positive(), height: num.positive() }),
  lang: z.string().max(40),
  fontsReady: z.boolean(),
  page: z.object({ width: num, height: num, overflowX: num, overflowBy: z.array(z.object({ sel, px: num })).max(5).optional(), inset: num.nullable(), hiddenChars: num.optional() }),
  styles: z.array(z.object({
    size: num, weight: num, italic: z.boolean().optional(), family: z.string().max(200), ls: num, lh: num.nullable(), caps: z.boolean(), mono: z.boolean(),
    script, role, count: num, chars: num, multiLine: num, sample: sel,
  })).max(40),
  faces: z.array(z.object({
    script: z.enum(['latin', 'hangul', 'kana']), face: z.string().max(200), system: z.boolean(), defaultFace: z.boolean(),
    weights: z.array(num).max(20), available: z.array(num).max(40).optional(), synthesized: z.array(z.string().max(20)).max(20), roles: z.array(role).max(3), chars: num,
  })).max(32),
  scriptPairs: z.array(z.object({
    latin: z.string().max(200), cjk: z.string().max(200), script: z.enum(['hangul', 'kana']), weight: num, heightRatio: num, stemRatio: num.nullable(), sample: z.string().max(200),
  })).max(8),
  lines: z.array(z.object({
    kind: z.enum(['mid-word', 'short-last', 'heading-last']), sel, text: z.string().max(80), lines: num, heading: z.boolean(),
    share: num.optional(), words: num.optional(), missing: z.array(z.enum(['text-wrap: balance', 'word-break: keep-all', 'word-break: auto-phrase'])).max(2).optional(),
  })).max(24),
  collisions: z.array(z.object({ sel, overlap: num, size: num })).max(12),
  color: z.object({
    neutral: num, image: num,
    hues: z.array(z.object({ hue: num, area: num, text: num, status: z.boolean(), where: z.array(sel).max(5) })).max(12),
  }),
  theme: z.object({ prefersDark: z.boolean(), forcedColors: z.boolean(), colorScheme: z.string().max(60), dark: num.min(0).max(1) }).optional(),
  spacing: z.array(z.tuple([num, num])).max(60),
  icons: z.array(z.object({ mode: z.enum(['stroke', 'fill', 'mixed', 'img']), size: num, stroke: num.nullable(), count: num, sample: sel })).max(20),
  images: z.array(z.object({ treatment: z.string().max(120), count: num, sample: sel })).max(12),
  figures: z.array(z.object({ sel, fonts: z.array(z.string().max(200)).max(8), hues: z.array(num).max(16) })).max(8),
  decorations: z.array(z.object({ sel, w: num, h: num, kind: z.enum(['aria-hidden', 'empty-alt', 'presentation', 'background']) })).max(16),
  limits: z.array(z.string().max(200)).max(10),
  /** Probe 2 and later; audit_rendered_ux needs it, audit_rendered_craft ignores it. */
  ux: zUxMeasurement.optional(),
});
