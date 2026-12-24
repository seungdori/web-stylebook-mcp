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
  limits: string[];
}
