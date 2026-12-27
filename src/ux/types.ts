/** Personal data a browser can fill, as the probe classifies text fields. Each is also an HTML autofill topic. */
export const UX_PERSONAL_FIELDS = ['name', 'email', 'tel', 'url', 'address', 'postal'] as const;

export interface UxTargetSample { sel: string; w: number; h: number; label: string }

export interface UxChoiceGroup {
  /** radio and checkbox: one named group or fieldset; select: its options; nav: top-level items; tabs: one tablist. */
  kind: 'radio' | 'checkbox' | 'select' | 'nav' | 'tabs';
  sel: string;
  count: number;
  label: string;
}

export interface UxForm {
  /** The form element, or "(no form element)" for fields outside any form. */
  sel: string;
  fields: number;
  required: number;
  /** Fieldsets, role=group and headings that split the fields into parts. */
  groups: number;
  submit: boolean;
  /** How many fields each list below holds; the lists keep up to 6 examples each. */
  counts: { unlabeled: number; placeholderOnly: number; typeMismatch: number; noAutocomplete: number; invalidUnexplained: number };
  /** No accessible name and no placeholder. */
  unlabeled: Array<{ sel: string; type: string }>;
  /** Only a placeholder names the field, and it disappears as people type. */
  placeholderOnly: Array<{ sel: string; placeholder: string }>;
  /** A plain text field whose name or label says it holds an email, phone or URL, so mobile keyboards and validation do not help. */
  typeMismatch: Array<{ sel: string; expected: 'email' | 'tel' | 'url' }>;
  /** A field for personal data (name, email, phone, website, address, postal code) without an autocomplete token. */
  noAutocomplete: Array<{ sel: string; field: (typeof UX_PERSONAL_FIELDS)[number] }>;
  /** aria-invalid fields whose error text is missing or not tied to them with aria-describedby or aria-errormessage. */
  invalidUnexplained: string[];
}

/** What the probe measures for UX on one rendered viewport (measurement.ux, craft probe 2 and later). */
export interface UxMeasurement {
  /** Interactive targets on the whole page. under24 follows WCAG 2.5.8: inline links, native checkboxes, radios and ranges, and targets with 24px of clear space are exempt. */
  targets: { count: number; under24: number; under44: number; inline: number; samples: UxTargetSample[] };
  choices: UxChoiceGroup[];
  /** The first viewport: interactive targets, action controls, and the action controls painted as filled, high-contrast buttons. */
  firstView: { interactive: number; actions: number; emphasized: Array<{ sel: string; label: string }> };
  forms: UxForm[];
  /** Visible error messages (role=alert, aria-errormessage targets, error-classed text). */
  errors: Array<{ sel: string; text: string }>;
  /** live: aria-live, status, alert, log and progressbar regions; progress: a progress element, aria-current="step" or step text. */
  status: { live: number; progress: boolean; stepText: string | null };
  /** Probe 3: text contrast, for body-text-meets-contrast in audit_rendered_checks. */
  contrast?: UxContrast;
  /** Probe 3: what changes when each control gets focus, for keyboard-focus-is-visible in audit_rendered_checks. */
  focus?: UxFocus;
  limits: string[];
}

/** Why the probe could not tell what is painted behind a text element. */
export const UX_CONTRAST_UNKNOWN = ['image', 'gradient', 'effect', 'overlay', 'opacity', 'text-fill', 'canvas', 'color'] as const;

export interface UxContrast {
  /** Visible text elements measured: elements with their own text, outside disabled controls. */
  checked: number;
  /** Elements under their WCAG AA threshold: 4.5:1, or 3:1 for large text (24px, or 18.66px bold). */
  below: number;
  /** Elements whose background the probe could not resolve. */
  unknown: number;
  /** The lowest resolved ratio, floored to two decimals; null when nothing resolved. */
  lowest: number | null;
  /** The page had more elements than the probe checks. */
  capped: boolean;
  /** Failing color pairs, lowest ratio first: one sample per text color, background and size class. */
  samples: Array<{ sel: string; text: string; fg: string; bg: string; ratio: number; px: number; weight: number; large: boolean }>;
  unknownSamples: Array<{ sel: string; why: (typeof UX_CONTRAST_UNKNOWN)[number] }>;
}

export interface UxFocus {
  /** Controls that took focus from script. */
  checked: number;
  /** The control or a box around it changed when focused. */
  shown: number;
  /** Nothing changed although the control matched :focus-visible. */
  none: number;
  /** Nothing changed and :focus-visible did not match, so a keyboard-only style may not have applied. */
  unknown: number;
  missing: Array<{ sel: string; label: string }>;
  shownSamples: Array<{ sel: string; props: string[] }>;
}
