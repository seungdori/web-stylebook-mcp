/**
 * Independent review tests for the UX explore change. The fixtures under tests/fixtures/ux-review are probe measurements
 * of ordinary, well-built pages (pages/*.html) taken with scripts/craft-measure.mjs in headless Chrome at the widths in
 * their names (billing-390 is pages/signup.html). Tests marked "FP" guard false positives the review found.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CatalogRepository } from '../src/catalog/repository.js';
import type { CraftMeasurement } from '../src/craft/types.js';
import { planDesignImprovement } from '../src/foundations/planner.js';
import { validateDesignImprovementResult } from '../src/improvement/evaluator.js';
import type { ImprovementResultInput } from '../src/improvement/schema.js';
import { zCraftMeasurement } from '../src/craft/schema.js';
import { auditRenderedUx } from '../src/ux/audit.js';

const m = (name: string): CraftMeasurement => JSON.parse(readFileSync(new URL(`./fixtures/ux-review/${name}.json`, import.meta.url), 'utf8'));
const ids = (name: string) => auditRenderedUx({ measurements: [m(name)] }).signals.map((s) => s.id);

describe('the tool input schema', () => {
  it('accepts every measurement the probe wrote', () => {
    for (const file of readdirSync(new URL('./fixtures/ux-review/', import.meta.url)).filter((name) => name.endsWith('.json'))) {
      const parsed = zCraftMeasurement.safeParse(m(file.replace('.json', '')));
      expect(parsed.success ? [] : parsed.error.issues, file).toEqual([]);
    }
  });

  it('REGRESSION: a Website field without autocomplete (pages/profile.html) does not reject the measurement', () => {
    const form = m('profile-390').ux!.forms[0]!;
    expect(form.noAutocomplete.map((n) => n.field)).toEqual(['name', 'url']);
    expect(ids('profile-390')).toContain('autocomplete');
  });
});

describe('audit_rendered_ux on ordinary pages', () => {
  it('a standard login form raises nothing', () => {
    expect(ids('login-390')).toEqual([]);
  });

  it('FP: "Workspace name" and "Default project name" are not personal-data name fields', () => {
    // settings.html: <label>Workspace name</label><input name="workspace_name">; autocomplete="name" would be wrong here.
    expect(ids('settings-390')).not.toContain('autocomplete');
  });

  it('FP: "Server IP address", "File name" and "Display name" are not personal-data fields', () => {
    const noAuto = m('billing-390').ux!.forms.flatMap((f) => f.noAutocomplete.map((n) => n.sel));
    expect(noAuto).not.toContain('#ip');
    expect(noAuto).not.toContain('#f');
  });

  it('FP: secondary buttons on a dark theme (background on a wrapper, not body) are not emphasized actions', () => {
    // dark.html: one #5b5bf0 primary and three #26262b secondary buttons on #0d0d0f.
    const emphasized = m('dark-1440').ux!.firstView.emphasized.map((e) => e.label);
    expect(emphasized).toEqual(['New project']);
    expect(ids('dark-1440')).not.toContain('emphasis-count');
  });

  it('FP: a Tailwind label class like has-[:invalid]:text-red-600 is not a visible error message', () => {
    expect(m('billing-390').ux!.errors).toEqual([]);
  });

  it('FP: a docs sidebar grouped under headings is not one decision; only the primary menu is counted', () => {
    const navs = m('docs-1440').ux!.choices.filter((c) => c.kind === 'nav');
    expect(navs.map((c) => [c.label, c.count])).toEqual([['Main', 4]]);
    expect(ids('docs-1440')).not.toContain('choice-count');
  });

  it('a checkout "Name" field without autocomplete is still flagged; a dark app shell and a primary nav outside <header> are judged right', () => {
    const noAuto = m('checkout-labels-1440').ux!.forms.flatMap((f) => f.noAutocomplete.map((n) => n.sel));
    expect(noAuto).toContain('#a');
    const shell = m('dark-shell-1440').ux!;
    expect(shell.firstView.emphasized.map((e) => e.label)).toEqual(['New issue', 'Invite']);
    expect(shell.choices.find((c) => c.kind === 'nav')?.count).toBe(9);
  });

  it('REGRESSION: common label forms "Full name *", "Name:", "Your full name", "Address:" and "이름 *" are personal-data fields', () => {
    // pages/checkout-labels.html: none of these inputs has autocomplete; v1 of the probe flagged all of them.
    // #a–#f, #g "Address:" and #h "이름 *": eight fields; the list keeps six examples and counts.noAutocomplete has all.
    const form = m('checkout-labels-1440').ux!.forms[0]!;
    expect(form.counts.noAutocomplete).toBe(8);
    for (const sel of ['#b', '#c', '#d']) expect(form.noAutocomplete.map((n) => n.sel), sel).toContain(sel);
    expect(auditRenderedUx({ measurements: [m('checkout-labels-1440')] }).signals.find((s) => s.id === 'autocomplete')?.count).toBe(8);
  });

  it('REGRESSION: an email placeholder on .org or company.com does not hide the field ("org"/"company" exclusion)', () => {
    const form = m('checkout-labels-1440').ux!.forms[0]!;
    expect(form.typeMismatch.map((t) => t.sel)).toContain('#e'); // type=text, placeholder you@company.com
    expect(form.noAutocomplete.map((n) => n.sel)).toEqual(expect.arrayContaining(['#e', '#f'])); // #f placeholder jane@acme.org
  });

  it('FP: a checkbox "Email me product updates" is not an email field missing autocomplete', () => {
    const noAuto = m('checkout-labels-1440').ux!.forms.flatMap((f) => f.noAutocomplete.map((n) => n.sel));
    expect(noAuto.some((sel) => sel.includes('news'))).toBe(false);
  });

  it('mixed forms (pages/forms-mixed.html): login, company, Korean and Japanese checkouts are judged right', () => {
    const forms = Object.fromEntries(m('forms-mixed-390').ux!.forms.map((f) => [f.sel, f]));
    expect(forms['#login']!.counts.noAutocomplete + forms['#login']!.counts.typeMismatch).toBe(0);
    expect(forms['#co']!.noAutocomplete).toEqual([]);
    expect(forms['#ko']!.noAutocomplete.map((n) => n.sel)).toEqual(['#k1', '#k2', '#k3', '#k4', '#k5', '#k6']);
    expect(forms['#ja']!.noAutocomplete.map((n) => n.sel)).toEqual(expect.arrayContaining(['#j1', '#j3', '#j4', '#j5']));
  });

  it('FP: a type=text search box with placeholder "Search by name or email" is not an email field', () => {
    const admin = m('forms-mixed-390').ux!.forms.find((f) => f.sel === '#admin')!;
    expect(admin.typeMismatch).toEqual([]);
    expect(admin.noAutocomplete).toEqual([]);
  });

  it('FN: "Company phone", "Team email", "Account email" as type=text are still the wrong keyboard (exclusion should only cover autocomplete)', () => {
    const co = m('forms-mixed-390').ux!.forms.find((f) => f.sel === '#co')!;
    expect(co.typeMismatch.map((t) => t.sel)).toEqual(['#cp', '#te', '#ae']);
  });

  it('search skip (pages/forms-search.html): store finder and 검색/検索 boxes are skipped; Company phone keeps its type check', () => {
    const forms = Object.fromEntries(m('forms-search-390').ux!.forms.map((f) => [f.sel, f]));
    expect(forms['#a']!.noAutocomplete).toEqual([]);
    expect(forms['#c']!.typeMismatch.length + forms['#c']!.noAutocomplete.length).toBe(0);
    expect(forms['#d']!.typeMismatch.map((t) => t.sel)).toEqual(['#cp']);
  });

  it('REGRESSION: a "find" in helper placeholder text does not hide a labelled Email field', () => {
    // <label>Email</label><input id="em" type="text" placeholder="So we can find your order">
    const form = m('forms-search-390').ux!.forms.find((f) => f.sel === '#e')!;
    expect(form.typeMismatch.map((t) => t.sel)).toContain('#em');
    expect(form.noAutocomplete.map((n) => n.sel)).toContain('#em');
  });

  it('edge cases: nested fieldsets, an unnamed radiogroup, a country list and shadow DOM (pages/edge.html)', () => {
    const ux = m('edge-1440').ux!;
    const byLabel = Object.fromEntries(ux.choices.map((c) => [`${c.kind}:${c.label}`, c.count]));
    expect(byLabel['checkbox:Pick topics']).toBe(3); // not 6: the nested fieldset's boxes are its own
    expect(byLabel['checkbox:Digest']).toBe(3);
    expect(byLabel['radio:']).toBe(2); // aria-labelledby points nowhere: no name, never the options' text
    expect(ux.choices.some((c) => c.kind === 'select' && c.label === 'Country')).toBe(false); // autocomplete="country": picked by name
    expect(byLabel['select:Time zone']).toBe(40);
    expect(ux.limits).toContain('shadow DOM: 1 open shadow root(s) not measured');
  });
});

describe('labels, errors and repeated forms (pages/labels-errors.html)', () => {
  const ux = m('labels-errors-390').ux!;
  const order = ux.forms.find((f) => f.sel === '#order')!;

  it('REGRESSION: label words in a wrapper beside the input still name the field', () => {
    expect(order.unlabeled).toEqual([]);
    expect(ids('labels-errors-390')).not.toContain('field-names');
  });

  it('REGRESSION: linked help text does not hide an error that sits beside the field unlinked', () => {
    // #ref links its error as well as its help; #po words the error inside the text it links.
    expect(order.invalidUnexplained).toEqual(['#qty']);
    // #invite and #join have a form summary, #code and #seat an icon, besides the error each field links. The last two
    // link an error that no class or id marks as one.
    for (const sel of ['#invite', '#code', '#join', '#seat']) expect(ux.forms.find((f) => f.sel === sel)!.invalidUnexplained, sel).toEqual([]);
    expect(ids('labels-errors-390')).toContain('error-link');
  });

  it('REGRESSION: three forms with the same class and radio name are three questions; unnamed radios are one per fieldset', () => {
    expect(ux.choices.filter((c) => c.kind === 'radio').map((c) => [c.label, c.count])).toEqual([['Morning', 3], ['Afternoon', 3], ['Evening', 3], ['Size', 3]]);
    expect(ids('labels-errors-390')).not.toContain('choice-count');
  });
});

it('REGRESSION: a capture without UX measurements is refused, not dropped from the result', () => {
  const { ux: _ux, ...old } = { ...m('login-390'), probeVersion: '1' };
  expect(() => auditRenderedUx({ measurements: [old as CraftMeasurement, m('docs-1440')] })).toThrow(/390px/);
});

const repo = CatalogRepository.load();
const example = JSON.parse(readFileSync(new URL('../skills/web-stylebook-design/references/example-result.json', import.meta.url), 'utf8')) as Omit<ImprovementResultInput, 'expectedPlanHash'>;
const plan = planDesignImprovement(example.plan, repo);
const validate = (submission: ImprovementResultInput['submission']) =>
  validateDesignImprovementResult({ plan: plan.query, expectedPlanHash: plan.workflow.planHash, submission }, repo);
type Sub = ImprovementResultInput['submission'];
const patchFinding = (patch: Record<string, unknown>, index = 0): Sub => ({
  ...example.submission,
  findings: example.submission.findings!.map((f, i) => (i === index ? { ...f, ...patch } : f)),
}) as Sub;

describe('validate_design_improvement_result findings rules', () => {
  it('the example passes complete', () => {
    expect(validate(example.submission).completion.status).toBe('complete');
  });

  it('a fixed finding whose only re-check looks at the before capture is not re-checked on the after capture', () => {
    const sub = patchFinding({ recheckIds: ['before-only'] });
    sub.checks = [...sub.checks, {
      id: 'before-only', targetId: 'contact-mobile', kind: 'behavior', verdict: 'pass', method: 'browser',
      summary: 'Looked at the original page.', captureIds: ['contact-mobile-before'], evidenceRefs: ['/x.json'],
      steps: ['Opened the page.'],
    }] as Sub['checks'];
    const codes = validate(sub).issues.map((i) => i.code);
    expect(codes).toContain('FINDING_RECHECK_MISSING');
  });

  it('REGRESSION: a passing build is not a re-check of a finding', () => {
    const sub = patchFinding({ recheckIds: ['build'] });
    sub.checks = [...sub.checks, {
      id: 'build', targetId: 'contact-mobile', kind: 'build', verdict: 'pass', method: 'static',
      summary: 'The build passed.', captureIds: ['contact-mobile-after'], evidenceRefs: ['/build.log'],
    }] as Sub['checks'];
    expect(validate(sub).issues.map((i) => i.code)).toContain('FINDING_RECHECK_MISSING');
  });

  it('a P1 finding deferred with a concrete blocker still keeps the run needs-work (design), though the next action says reporting the blocker is enough', () => {
    const result = validate(patchFinding({ outcome: 'deferred', changeIds: undefined, recheckIds: undefined, reason: 'Blocked: the error copy is owned by the API team and ships next sprint.' }));
    expect(result.completion.status).toBe('needs-work');
    const blocker = result.issues.find((i) => i.code === 'FINDING_BLOCKER_OPEN');
    // The localized next action reads "fix P0/P1 now, or report the concrete blocker"; reporting it does not clear the issue.
    expect(blocker).toBeDefined();
  });

  it('a finding for an unknown target is reported', () => {
    const codes = validate(patchFinding({ targetId: 'nope' })).issues.map((i) => i.code);
    expect(codes.length).toBeGreaterThan(0);
  });

  it('dropping all findings lets the same improved run pass (v4 optional) while recording only P3 fixes is refused', () => {
    const p3 = { ...example.submission, findings: example.submission.findings!.map((f) => ({ ...f, priority: 'P3' as const })) };
    expect(validate(p3).valid).toBe(false);
    const { findings: _f, ...bare } = example.submission;
    expect(validate(bare as Sub).valid).toBe(true);
  });

  it('a duplicate exploration area is reported', () => {
    const sub = { ...example.submission, exploration: [...example.submission.exploration!, example.submission.exploration![0]!] };
    expect(() => validate(sub)).toThrow();
  });
});
