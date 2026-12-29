// audit_rendered_checks: no-horizontal-scroll, body-text-meets-contrast and keyboard-focus-is-visible from probe 3
// measurements and host screenshots, the opt-in interaction-hover-feedback, and the round trip through
// validate_design_audit_result. The states fixtures were measured on tests/fixtures/craft/pages/states.html.
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { DEFAULT_AUDIT_GROUP_IDS } from '../src/audit/planner.js';
import { zCraftMeasurement } from '../src/craft/schema.js';
import type { CraftMeasurement } from '../src/craft/types.js';
import {
  DEFAULT_RENDERED_CHECKS, RENDERED_CHECKS_BUDGET_BYTES, RENDERED_CHECK_IDS, RenderedChecksError, auditRenderedChecks, renderRenderedChecks,
  type RenderedCheckId, type RenderedScreenshot,
} from '../src/rendered/checks.js';
import { THEME_CHECK_IDS } from '../src/rendered/themes.js';
import { createWebStylebookServer } from '../src/server.js';

const fixture = (name: string): CraftMeasurement => JSON.parse(readFileSync(new URL(`./fixtures/craft/${name}.json`, import.meta.url), 'utf8'));
const WIDTHS = [390, 800, 1440] as const;
const states = () => WIDTHS.map((width) => ({ ...fixture(`states-${width}`), targetId: `states-${width}` }));
const shot = (targetId: string, shows: RenderedScreenshot['shows'], extra: Partial<RenderedScreenshot> = {}): RenderedScreenshot => (
  { targetId, shows, artifactRef: `shots/${targetId}-${shows}.png`, ...extra });
const pagesAndFocus = (ids: string[]) => ids.flatMap((id) => [shot(id, 'page'), shot(id, 'focus', { selector: 'button.plain' })]);
const ids = WIDTHS.map((width) => `states-${width}`);
const verdicts = (result: ReturnType<typeof auditRenderedChecks>, checkId: string) => result.results.filter((r) => r.checkId === checkId).map((r) => `${r.targetId}:${r.verdict}`);
/** Every check a call may ask beside the default ones: the theme checks take a call of their own. */
const OTHERS: RenderedCheckId[] = [...DEFAULT_RENDERED_CHECKS, 'interaction-hover-feedback'];

describe('probe 3 measurements', () => {
  it('parse with the shared schema, and older probes still parse', () => {
    for (const width of WIDTHS) {
      const parsed = zCraftMeasurement.parse(fixture(`states-${width}`));
      expect(parsed.probeVersion).toBe('3');
      expect(parsed.ux?.contrast).toBeDefined();
      expect(parsed.ux?.focus).toBeDefined();
    }
    expect(zCraftMeasurement.parse(fixture('content-before-390')).probeVersion).toBe('1');
    expect(zCraftMeasurement.parse(JSON.parse(readFileSync(new URL('./fixtures/ux/checkout-defects-390.json', import.meta.url), 'utf8'))).probeVersion).toBe('2');
  });

  it('record the planted defects: the wide box at 390px, the light gray line, the unknown backgrounds and the button without focus', () => {
    const [narrow, medium, wide] = states();
    expect(narrow!.page.overflowX).toBeGreaterThan(200);
    expect(narrow!.page.overflowBy?.[0]?.sel).toMatch(/div\.wide$/);
    for (const m of [medium!, wide!]) expect(m.page.overflowX).toBe(0);
    for (const m of [narrow!, medium!, wide!]) {
      expect(m.ux!.contrast!.samples.map((s) => s.sel)).toEqual(['body > main > p.muted']);
      expect(m.ux!.contrast!.samples[0]!.ratio).toBeCloseTo(2.81, 2);
      expect(m.ux!.contrast!.unknownSamples.map((u) => u.why).sort()).toEqual(['image', 'overlay']);
      expect(m.ux!.focus).toMatchObject({ checked: 3, shown: 2, none: 1, unknown: 0 });
      expect(m.ux!.focus!.missing[0]!.sel).toMatch(/button\.plain$/);
    }
  });
});

describe('auditRenderedChecks', () => {
  it('answers the three default checks per band, and asserts only where the plan\'s screenshot is there', () => {
    const bare = auditRenderedChecks({ measurements: states() });
    expect(bare.checks).toEqual(['no-horizontal-scroll', 'body-text-meets-contrast', 'keyboard-focus-is-visible']);
    expect(bare.targets.map((t) => t.band)).toEqual(['narrow', 'medium', 'wide']);
    expect(verdicts(bare, 'no-horizontal-scroll')).toEqual(ids.map((id) => `${id}:NOT_VERIFIED`));
    expect(verdicts(bare, 'keyboard-focus-is-visible')).toEqual(ids.map((id) => `${id}:NOT_VERIFIED`));
    // Contrast rests on computed styles alone, so it needs no screenshot.
    expect(verdicts(bare, 'body-text-meets-contrast')).toEqual(ids.map((id) => `${id}:FIX_NOW`));
    expect(bare.next.join(' ')).toContain('shows "page"');
    expect(bare.next.join(' ')).toContain('Press Tab until main > div.card > button.plain has focus');

    const full = auditRenderedChecks({ measurements: states(), screenshots: pagesAndFocus(ids) });
    expect(verdicts(full, 'no-horizontal-scroll')).toEqual(['states-390:FIX_NOW', 'states-800:PASS', 'states-1440:PASS']);
    expect(verdicts(full, 'keyboard-focus-is-visible')).toEqual(ids.map((id) => `${id}:FIX_NOW`));
    const scroll = full.results.find((r) => r.checkId === 'no-horizontal-scroll' && r.targetId === 'states-390')!;
    expect(scroll.rationale).toContain('270px');
    expect(scroll.remediation).toContain('div.wide');
    expect(full.evidence.find((e) => e.id === scroll.evidenceRefs[0])).toMatchObject({ type: 'dom', outcome: 'failed', actual: { overflowX: 270 } });
    const contrast = full.results.find((r) => r.checkId === 'body-text-meets-contrast')!;
    expect(contrast.rationale).toContain('#9a9a9a/#ffffff 2.81:1');
    expect(contrast.rationale).toContain('image');
    const focus = full.results.find((r) => r.checkId === 'keyboard-focus-is-visible')!;
    expect(focus.rationale).toContain('"No hover, no focus"');
    expect(full.evidence.find((e) => e.id === focus.evidenceRefs[0])).toMatchObject({ type: 'interaction', phase: 'after', outcome: 'failed' });
    expect(full.evidence.find((e) => e.id === focus.evidenceRefs[1])).toMatchObject({ type: 'screenshot', artifactRef: 'shots/states-390-focus.png' });
  });

  it('points a repeated finding and fix at the first target, and the text lists each fix once', () => {
    const result = auditRenderedChecks({ measurements: states(), screenshots: pagesAndFocus(ids) });
    const second = result.results.filter((r) => r.targetId === 'states-800' && r.verdict === 'FIX_NOW');
    expect(second.map((r) => r.rationale)).toEqual(['Same as states-390.', 'Same as states-390.']);
    expect(second.map((r) => r.remediation)).toEqual(['Same fix as states-390.', 'Same fix as states-390.']);
    const text = renderRenderedChecks(result);
    expect(text).not.toContain('Same');
    expect(text.match(/^- body-text-meets-contrast: Darken/gm)).toHaveLength(1);
    expect(text).toContain('FIX_NOW: body-text-meets-contrast, keyboard-focus-is-visible');
  });

  it('keeps contrast and focus NOT_VERIFIED while anything is unknown, and passes them when nothing is', () => {
    const base = fixture('states-1440');
    const ux = base.ux!;
    const clean = { ...base, targetId: 'clean', ux: { ...ux, contrast: { ...ux.contrast!, below: 0, unknown: 0, samples: [], unknownSamples: [], lowest: 4.62 }, focus: { ...ux.focus!, none: 0, shown: 3, missing: [] } } };
    const passed = auditRenderedChecks({ measurements: [clean], screenshots: [shot('clean', 'focus')] });
    expect(passed.results.map((r) => `${r.checkId}:${r.verdict}`)).toEqual(['no-horizontal-scroll:NOT_VERIFIED', 'body-text-meets-contrast:PASS', 'keyboard-focus-is-visible:PASS']);
    expect(passed.results[1]!.rationale).toContain('4.62:1');

    const unknown = { ...clean, ux: { ...clean.ux, contrast: { ...clean.ux.contrast, unknown: 2, unknownSamples: ux.contrast!.unknownSamples }, focus: { ...clean.ux.focus, unknown: 1, shown: 2 } } };
    const undecided = auditRenderedChecks({ measurements: [unknown], screenshots: [shot('clean', 'focus')] });
    expect(undecided.results.slice(1).map((r) => r.verdict)).toEqual(['NOT_VERIFIED', 'NOT_VERIFIED']);
    expect(undecided.evidence.filter((e) => e.type !== 'screenshot' && e.type !== 'dom').map((e) => e.outcome)).toEqual(['cant-tell', 'cant-tell']);

    const capped = { ...clean, ux: { ...clean.ux, contrast: { ...clean.ux.contrast, capped: true } } };
    expect(auditRenderedChecks({ measurements: [capped] }).results[1]!.verdict).toBe('NOT_VERIFIED');
  });

  it('asks for probe 3 when a measurement has no contrast or focus, and still answers overflow', () => {
    for (const old of [fixture('content-before-390'), JSON.parse(readFileSync(new URL('./fixtures/ux/checkout-defects-390.json', import.meta.url), 'utf8'))]) {
      const result = auditRenderedChecks({ measurements: [{ ...old, targetId: 'old' }], screenshots: [shot('old', 'page')] });
      expect(result.results.map((r) => `${r.checkId}:${r.verdict}`)).toEqual([
        `no-horizontal-scroll:${old.page.overflowX > 1 ? 'FIX_NOW' : 'PASS'}`, 'body-text-meets-contrast:NOT_VERIFIED', 'keyboard-focus-is-visible:NOT_VERIFIED',
      ]);
      expect(result.results[1]!.rationale).toContain(`probe ${old.probeVersion}`);
      expect(result.next.join(' ')).toContain('run probe 4');
    }
  });

  it('records hover from the host, calls a phone viewport not applicable, and asks for captures at the wider ones', () => {
    const checks = OTHERS;
    const asked = auditRenderedChecks({ measurements: states(), checks });
    expect(verdicts(asked, 'interaction-hover-feedback')).toEqual(['states-390:NOT_APPLICABLE', 'states-800:NOT_VERIFIED', 'states-1440:NOT_VERIFIED']);
    expect(asked.results.find((r) => r.checkId === 'interaction-hover-feedback' && r.targetId === 'states-800')!.rationale).toContain('shows "hover"');

    const hovered = auditRenderedChecks({
      measurements: states(), checks,
      screenshots: [shot('states-800', 'hover', { selector: 'a.btn', changed: true }), shot('states-1440', 'hover', { selector: 'a.btn', changed: true }),
        shot('states-1440', 'hover', { selector: 'button.plain', changed: false })],
    });
    expect(verdicts(hovered, 'interaction-hover-feedback')).toEqual(['states-390:NOT_APPLICABLE', 'states-800:PASS', 'states-1440:RISK']);
    const risk = hovered.results.find((r) => r.checkId === 'interaction-hover-feedback' && r.targetId === 'states-1440')!;
    expect(risk.rationale).toContain('button.plain');
    expect(risk.evidenceRefs).toHaveLength(3);
    expect(hovered.evidence.find((e) => e.id === risk.evidenceRefs[0])).toMatchObject({ type: 'interaction', phase: 'after', outcome: 'failed' });
  });

  it('rejects input that cannot be matched to a measurement', () => {
    const m = states();
    expect(() => auditRenderedChecks({ measurements: [] })).toThrow(RenderedChecksError);
    expect(() => auditRenderedChecks({ measurements: [...m, { ...m[0]!, targetId: 'fourth' }] })).toThrow(/at most 3/);
    expect(() => auditRenderedChecks({ measurements: [m[0]!, { ...m[1]!, targetId: m[0]!.targetId }] })).toThrow(/unique/);
    expect(() => auditRenderedChecks({ measurements: m, screenshots: [shot('elsewhere', 'page')] })).toThrow(/no measurement has/);
    expect(() => auditRenderedChecks({ measurements: m, screenshots: [shot('states-800', 'hover', { selector: 'a.btn' })] })).toThrow(/needs selector and changed/);
    // The theme checks take a call of their own, with up to five measurements.
    expect(() => auditRenderedChecks({ measurements: m, checks: ['body-text-meets-contrast', 'theme-dark-text-contrast'] })).toThrow(/call of their own/);
    const five = [...m, { ...m[0]!, targetId: 'fourth' }, { ...m[1]!, targetId: 'fifth' }];
    expect(auditRenderedChecks({ measurements: five, checks: [...THEME_CHECK_IDS] }).results).toHaveLength(15);
    expect(() => auditRenderedChecks({ measurements: [...five, { ...m[2]!, targetId: 'sixth' }], checks: [...THEME_CHECK_IDS] })).toThrow(/at most 5/);
    expect(() => auditRenderedChecks({ measurements: five.slice(0, 4) })).toThrow(/at most 3 measurements per call \(5 in a call of only theme-\* checks\)/);
    // Without targetIds, two measurements at one width still get distinct targets.
    const twins = auditRenderedChecks({ measurements: [fixture('states-390'), fixture('states-390')] });
    expect(twins.targets.map((t) => t.targetId)).toEqual(['viewport-390-1', 'viewport-390-2']);
  });

  // The heaviest input of each kind of call: three measurements and the four checks of the default and
  // interaction-states groups on the states fixtures (probe 3, every default check failing) or on the themes fixtures
  // (light, dark and forced colors at 1440px), and the theme checks on five renders, the dark one and four
  // forced-colors ones that each cite a focus capture.
  const budgetCases: Record<string, { checks: RenderedCheckId[]; measurements: () => CraftMeasurement[]; screenshots: number }> = {
    states: { checks: OTHERS, measurements: () => states(), screenshots: 9 },
    themes: { checks: OTHERS, measurements: () => ['', '-dark', '-forced'].map((theme) => fixture(`themes-defects-1440${theme}`)), screenshots: 9 },
    'theme checks': { checks: [...THEME_CHECK_IDS], measurements: () => ['-dark', '-forced', '-forced', '-forced', '-forced'].map((theme) => fixture(`themes-defects-1440${theme}`)), screenshots: 4 },
  };
  it.each(Object.keys(budgetCases))(`stays under ${RENDERED_CHECKS_BUDGET_BYTES / 1024} KiB with 64-character targetIds, nine screenshots with 120-character artifactRefs and every check of one call (%s)`, (name) => {
    const { checks, measurements: make, screenshots: cited } = budgetCases[name]!;
    for (const locale of ['en', 'ko', 'ja'] as const) {
      const measurements = make().map((m, i) => ({ ...m, targetId: `https://example.com/checkout/${m.viewport.width}-${i}`.padEnd(64, '-') }));
      // Focus captures come first in a theme call, which cites only those of the forced-colors renders.
      const subjects = cited === 9 ? (['page', 'focus', 'hover'] as const) : (['focus', 'page'] as const);
      const screenshots = subjects.flatMap((shows) => measurements.map((m) => ({
        targetId: m.targetId, shows, artifactRef: `artifacts/${m.viewport.width}/${shows}`.padEnd(120, 'a'),
        ...(shows === 'page' ? {} : { selector: 'main > div.card > button.plain'.padEnd(200, 'x') }), ...(shows === 'hover' ? { changed: false } : {}),
        contentHash: `sha256:${'f'.repeat(64)}`, capturedAt: '2026-12-28T08:00:00.000Z',
      }))).slice(0, 9);
      const result = auditRenderedChecks({ measurements, screenshots, checks, locale });
      const bytes = Buffer.byteLength(JSON.stringify({ content: [{ type: 'text', text: renderRenderedChecks(result) }], structuredContent: result }));
      expect(bytes, locale).toBeLessThan(RENDERED_CHECKS_BUDGET_BYTES);
      expect(result.evidence.filter((e) => e.type === 'screenshot'), locale).toHaveLength(cited);
      expect(result.evidence.every((e) => e.id.length <= 64), locale).toBe(true);
    }
  });

  it('speaks Korean and Japanese', () => {
    const ko = auditRenderedChecks({ measurements: states(), screenshots: pagesAndFocus(ids), locale: 'ko' });
    expect(ko.results[0]!.rationale).toContain('가로로 270px');
    expect(ko.results[1]!.remediation).toContain('4.5:1');
    expect(ko.results.find((r) => r.targetId === 'states-800' && r.verdict === 'FIX_NOW')!.rationale).toBe('states-390와 같은 결과입니다.');
    const ja = auditRenderedChecks({ measurements: states(), locale: 'ja' });
    expect(ja.results[0]!.rationale).toContain('横に 270px');
    expect(renderRenderedChecks(ja)).toContain('# 描画検査 (ja)');
  });
});

describe('audit_rendered_checks over MCP with validate_design_audit_result', () => {
  let client: Client;
  let server: ReturnType<typeof createWebStylebookServer>;
  beforeAll(async () => {
    server = createWebStylebookServer();
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    client = new Client({ name: 'rendered-checks', version: '0.0.0' });
    await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
  });
  afterAll(async () => { await client?.close(); await server?.close(); });

  const validate = async (plan: Record<string, unknown>, result: { targets: Array<{ targetId: string; viewport: { width: number; height: number } }>; evidence: unknown[]; results: unknown[] }) => {
    const planned = await client.callTool({ name: 'get_design_audit_plan', arguments: plan });
    const planHash = (planned.structuredContent as { identity: { planHash: string } }).identity.planHash;
    const validated = await client.callTool({
      name: 'validate_design_audit_result',
      arguments: {
        plan, expectedPlanHash: planHash,
        targets: result.targets.map((t) => ({ id: t.targetId, surface: 'global', viewport: t.viewport })),
        evidence: result.evidence, results: result.results,
      },
    });
    expect(validated.isError).toBeFalsy();
    return validated.structuredContent as {
      issues: Array<{ checkId?: string; code: string; severity: string }>;
      results: Array<{ checkId: string; targetId: string; verdict: string }>;
      coverage: { scope: { viewports: Array<{ checkId: string; status: string; ranges: Array<{ id: string; targetIds: string[] }> }> } };
    };
  };

  for (const locale of ['en', 'ko', 'ja'] as const) {
    it(`leaves no issue on its checks in the default plan and covers every no-horizontal-scroll band (${locale})`, async () => {
      const called = await client.callTool({ name: 'audit_rendered_checks', arguments: { measurements: states(), screenshots: pagesAndFocus(ids), locale } });
      expect(called.isError).toBeFalsy();
      const result = called.structuredContent as Parameters<typeof validate>[1];
      const body = await validate({ locale }, result);
      expect(body.issues.filter((i) => i.checkId && ['no-horizontal-scroll', 'body-text-meets-contrast', 'keyboard-focus-is-visible'].includes(i.checkId))).toEqual([]);
      const verdictOf = (checkId: string, targetId: string) => body.results.find((r) => r.checkId === checkId && r.targetId === targetId)?.verdict;
      expect(verdictOf('no-horizontal-scroll', 'states-390')).toBe('FIX_NOW');
      expect(verdictOf('keyboard-focus-is-visible', 'states-1440')).toBe('FIX_NOW');
      const bands = body.coverage.scope.viewports.find((v) => v.checkId === 'no-horizontal-scroll')!;
      expect(bands.status).toBe('verified');
      expect(bands.ranges.map((r) => `${r.id}:${r.targetIds.join(',')}`)).toEqual(['narrow:states-390', 'medium:states-800', 'wide:states-1440']);
      const text = (called.content as Array<{ type: string; text: string }>)[0]!.text;
      expect(text).toContain('states-390');
    });
  }

  it('validates hover evidence with the interaction-states plan', async () => {
    const screenshots = [...pagesAndFocus(ids), shot('states-800', 'hover', { selector: 'a.btn', changed: true }), shot('states-1440', 'hover', { selector: 'button.plain', changed: false })];
    const called = await client.callTool({ name: 'audit_rendered_checks', arguments: { measurements: states(), screenshots, checks: [...DEFAULT_RENDERED_CHECKS, 'interaction-hover-feedback'] } });
    // An includeGroups list replaces the default groups, so the plan names them beside interaction-states.
    const body = await validate({ includeGroups: [...DEFAULT_AUDIT_GROUP_IDS, 'interaction-states'] }, called.structuredContent as Parameters<typeof validate>[1]);
    expect(body.issues.filter((i) => i.checkId && (RENDERED_CHECK_IDS as readonly string[]).includes(i.checkId))).toEqual([]);
    expect(body.results.filter((r) => r.checkId === 'interaction-hover-feedback').map((r) => r.verdict)).toEqual(['NOT_APPLICABLE', 'PASS', 'RISK']);
  });

  it('turns bad input into INVALID_INPUT', async () => {
    const r = await client.callTool({ name: 'audit_rendered_checks', arguments: { measurements: states(), screenshots: [shot('elsewhere', 'page')] } });
    expect(r.isError).toBe(true);
    expect((r.structuredContent as { error: { code: string } }).error.code).toBe('INVALID_INPUT');
    const hash = await client.callTool({ name: 'audit_rendered_checks', arguments: { measurements: states(), screenshots: [{ ...shot('states-390', 'page'), contentHash: 'abc' }] } });
    expect(hash.isError).toBe(true);
  });
});
