import { z } from 'zod';
import { UX_PERSONAL_FIELDS } from './types.js';

/** Input bounds for measurement.ux: the probe's own caps with headroom, so a hand-edited one cannot grow without limit. */
const num = z.number().finite();
const sel = z.string().max(300);
const label = z.string().max(200);

export const zUxMeasurement = z.object({
  targets: z.object({
    count: num, under24: num, under44: num, inline: num,
    samples: z.array(z.object({ sel, w: num, h: num, label })).max(8),
  }),
  choices: z.array(z.object({ kind: z.enum(['radio', 'checkbox', 'select', 'nav', 'tabs']), sel, count: num, label })).max(16),
  firstView: z.object({ interactive: num, actions: num, emphasized: z.array(z.object({ sel, label })).max(10) }),
  forms: z.array(z.object({
    sel, fields: num, required: num, groups: num, submit: z.boolean(),
    counts: z.object({ unlabeled: num, placeholderOnly: num, typeMismatch: num, noAutocomplete: num, invalidUnexplained: num }).strict(),
    unlabeled: z.array(z.object({ sel, type: z.string().max(40) })).max(8),
    placeholderOnly: z.array(z.object({ sel, placeholder: label })).max(8),
    typeMismatch: z.array(z.object({ sel, expected: z.enum(['email', 'tel', 'url']) })).max(8),
    noAutocomplete: z.array(z.object({ sel, field: z.enum(UX_PERSONAL_FIELDS) })).max(8),
    invalidUnexplained: z.array(sel).max(8),
  })).max(10),
  errors: z.array(z.object({ sel, text: label })).max(10),
  status: z.object({ live: num, progress: z.boolean(), stepText: z.string().max(60).nullable() }),
  limits: z.array(z.string().max(200)).max(10),
});
