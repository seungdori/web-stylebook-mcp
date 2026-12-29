// The opt-in themes audit group (#19 v2): the plan, the evaluator's theme scope, and audit_rendered_checks on probe 4
// measurements of tests/fixtures/craft/pages/themes-{defects,good}.html rendered light, with prefers-color-scheme: dark,
// and with forced-colors: active (scripts/craft-measure.mjs --media), and of states.html under the dark preference.
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { validateDesignAuditResult, type AuditTarget } from '../src/audit/evaluator.js';
import { AUDIT_CHECK_SCOPES } from '../src/audit/check-scope.js';
import { DEFAULT_AUDIT_GROUP_IDS, planDesignAudit } from '../src/audit/planner.js';
import { CatalogRepository } from '../src/catalog/repository.js';
import { zCraftMeasurement } from '../src/craft/schema.js';
import type { CraftMeasurement } from '../src/craft/types.js';
import { auditRenderedChecks, DEFAULT_RENDERED_CHECKS, renderRenderedChecks, type RenderedScreenshot } from '../src/rendered/checks.js';
import { paintedDark, renderedTheme, THEME_CHECK_IDS, themeChecks } from '../src/rendered/themes.js';
import { createWebStylebookServer } from '../src/server.js';
import { wellFormedAudit } from './helpers/audit-fixture.js';

const repo = CatalogRepository.load();
const fixture = (name: string): CraftMeasurement => JSON.parse(readFileSync(new URL(`./fixtures/craft/${name}.json`, import.meta.url), 'utf8'));
const RENDERS = ['light', 'dark', 'forced'] as const;
/** The light, dark and forced-colors renders of one page at 1440px, with targetIds such as defects-dark. */
const renders = (page: 'defects' | 'good') => RENDERS.map((render) => ({ ...fixture(`themes-${page}-1440${render === 'light' ? '' : `-${render}`}`), targetId: `${page}-${render}` }));
const shot = (targetId: string, shows: RenderedScreenshot['shows'], extra: Partial<RenderedScreenshot> = {}): RenderedScreenshot => ({ targetId, shows, artifactRef: `shots/${targetId}-${shows}.png`, ...extra });
const captures = (page: string) => RENDERS.flatMap((render) => [shot(`${page}-${render}`, 'page'), shot(`${page}-${render}`, 'focus', { selector: 'a.btn' })]);
const THEMED = [...DEFAULT_RENDERED_CHECKS, ...THEME_CHECK_IDS];
const verdictsOf = (result: ReturnType<typeof auditRenderedChecks>, targetId: string) => Object.fromEntries(
  result.results.filter((r) => r.targetId === targetId).map((r) => [r.checkId, r.verdict]));
const themesPlan = { includeGroups: [...DEFAULT_AUDIT_GROUP_IDS, 'themes'] as const };

describe('the themes audit group', () => {
  it('is opt-in: the default plan has no theme check, and adding the group adds the three with their criteria', () => {
    expect(planDesignAudit({}, repo).checks.some((check) => check.groupId === 'themes')).toBe(false);
    const plan = planDesignAudit({ includeGroups: [...themesPlan.includeGroups], locale: 'ko' }, repo);
    const themed = plan.checks.filter((check) => check.groupId === 'themes');
    expect(themed.map((check) => check.id)).toEqual([...THEME_CHECK_IDS]);
    expect(themed.map((check) => check.source)).toEqual(THEME_CHECK_IDS.map((checkId) => ({ kind: 'themes', checkId })));
    expect(themed[0]!.criterion).toContain('다크 테마');
    expect(themed.find((check) => check.id === 'theme-forced-colors-focus')).toMatchObject({ severity: 'blocker', applicability: 'always' });
    expect(plan.identity.planHash).not.toBe(planDesignAudit({}, repo).identity.planHash);
  });

  it('scopes each check to the theme it names, and its localized text exists in every language', () => {
    expect(AUDIT_CHECK_SCOPES['theme-dark-text-contrast']?.themes).toEqual(['dark']);
    expect(AUDIT_CHECK_SCOPES['theme-dark-color-scheme']?.themes).toEqual(['dark']);
    expect(AUDIT_CHECK_SCOPES['theme-forced-colors-focus']).toEqual({ themes: ['high-contrast'], interactionPhases: ['after'] });
    for (const locale of ['en', 'ko', 'ja'] as const) {
      for (const check of themeChecks(locale)) expect([check.criterion, check.why, check.remediation].every(Boolean), `${check.id} ${locale}`).toBe(true);
    }
  });
});

describe('probe 4 theme records', () => {
  it('parse, and tell the light, dark and forced-colors renders apart', () => {
    for (const page of ['defects', 'good'] as const) {
      const [light, dark, forced] = renders(page).map((m) => zCraftMeasurement.parse(m));
      expect([light, dark, forced].map((m) => m!.probeVersion)).toEqual(['4', '4', '4']);
      expect([light, dark, forced].map((m) => renderedTheme(m!.theme!))).toEqual(['light', 'dark', 'high-contrast']);
      expect(paintedDark(dark!.theme!)).toBe(true);
      expect(paintedDark(forced!.theme!)).toBe(false);
    }
    expect(renders('defects')[1]!.theme!.colorScheme).toBe('normal');
    expect(renders('good')[1]!.theme!.colorScheme).toBe('light dark');
    // states.html has no dark theme: asked for dark, it stays light.
    const stayed = fixture('states-1440-dark').theme!;
    expect(stayed).toMatchObject({ prefersDark: true, forcedColors: false });
    expect(renderedTheme(stayed)).toBe('dark');
    expect(paintedDark(stayed)).toBe(false);
  });

  it('record the planted defects: link blue and light-theme gray on the dark background, and a box-shadow-only focus ring', () => {
    const [, dark, forced] = renders('defects');
    expect(dark!.ux!.contrast!.below).toBe(2);
    expect(dark!.ux!.contrast!.samples.map((sample) => sample.fg)).toEqual(['#0000ee', '#595959']);
    expect(forced!.ux!.focus).toMatchObject({ checked: 4, none: 2 });
    const [, goodDark, goodForced] = renders('good');
    expect(goodDark!.ux!.contrast!.below).toBe(0);
    expect(goodForced!.ux!.focus!.none).toBe(0);
  });
});

describe('auditRenderedChecks with the theme checks', () => {
  it('finds the dark-theme and forced-colors defects on their own renders and answers the other renders NOT_APPLICABLE', () => {
    const result = auditRenderedChecks({ measurements: renders('defects'), screenshots: captures('defects'), checks: THEMED });
    expect(result.targets.map((t) => t.theme)).toEqual(['light', 'dark', 'high-contrast']);
    expect(verdictsOf(result, 'defects-light')).toMatchObject({
      'body-text-meets-contrast': 'PASS', 'theme-dark-text-contrast': 'NOT_APPLICABLE', 'theme-dark-color-scheme': 'NOT_APPLICABLE', 'theme-forced-colors-focus': 'NOT_APPLICABLE',
    });
    expect(verdictsOf(result, 'defects-dark')).toMatchObject({
      'body-text-meets-contrast': 'FIX_NOW', 'theme-dark-text-contrast': 'FIX_NOW', 'theme-dark-color-scheme': 'RISK', 'theme-forced-colors-focus': 'NOT_APPLICABLE',
    });
    // Forced colors replace the page's colors, so text contrast is not judged there.
    expect(verdictsOf(result, 'defects-forced')).toMatchObject({
      'body-text-meets-contrast': 'NOT_VERIFIED', 'keyboard-focus-is-visible': 'FIX_NOW', 'theme-forced-colors-focus': 'FIX_NOW', 'theme-dark-text-contrast': 'NOT_APPLICABLE',
    });
    const pick = (checkId: string, targetId: string) => result.results.find((r) => r.checkId === checkId && r.targetId === targetId)!;
    // A theme check that reads the same measurement as a default check points to it, with its own fix.
    expect(pick('theme-dark-text-contrast', 'defects-dark').rationale).toBe('Same as body-text-meets-contrast.');
    expect(pick('theme-dark-text-contrast', 'defects-dark').evidenceRefs).toEqual(pick('body-text-meets-contrast', 'defects-dark').evidenceRefs);
    expect(pick('theme-dark-text-contrast', 'defects-dark').remediation).toContain('link');
    expect(pick('theme-dark-color-scheme', 'defects-dark').rationale).toContain('"normal"');
    expect(pick('theme-dark-color-scheme', 'defects-dark').remediation).toContain('color-scheme: light dark');
    expect(pick('theme-forced-colors-focus', 'defects-forced').remediation).toContain('outline');
    expect(result.evidence.find((e) => e.id === pick('theme-dark-color-scheme', 'defects-dark').evidenceRefs[0])).toMatchObject({ outcome: 'failed', actual: { colorScheme: 'normal' } });
    // Out of a check's theme, the target's own theme is the answer: no evidence is cited.
    expect(pick('theme-dark-text-contrast', 'defects-light').evidenceRefs).toEqual([]);
    expect(result.next.join(' ')).not.toMatch(/prefers-color-scheme: dark \(/);

    const text = renderRenderedChecks(result);
    expect(text).toContain('## defects-dark (1440×900, wide, dark, probe 4)');
    expect(text).toContain('- theme-dark-color-scheme:');
    expect(text).not.toContain('- theme-dark-text-contrast: Same as');
    expect(text).toContain('- theme-dark-text-contrast: In the dark theme');
  });

  it('passes the page that declares color-scheme, picks dark-theme colors and draws focus with an outline', () => {
    const result = auditRenderedChecks({ measurements: renders('good'), screenshots: captures('good'), checks: THEMED });
    expect(verdictsOf(result, 'good-dark')).toMatchObject({ 'theme-dark-text-contrast': 'PASS', 'theme-dark-color-scheme': 'PASS' });
    expect(verdictsOf(result, 'good-forced')).toMatchObject({ 'theme-forced-colors-focus': 'PASS', 'keyboard-focus-is-visible': 'PASS' });
    expect(result.results.filter((r) => r.verdict === 'FIX_NOW' || r.verdict === 'RISK')).toEqual([]);
  });

  it('asks for a focus capture on the forced-colors render before it asserts', () => {
    const result = auditRenderedChecks({ measurements: renders('defects'), checks: THEMED });
    expect(verdictsOf(result, 'defects-forced')['theme-forced-colors-focus']).toBe('NOT_VERIFIED');
    expect(result.next.some((line) => line.includes('defects-forced') || line.includes('Press Tab'))).toBe(true);
  });

  it('answers the dark checks NOT_APPLICABLE when the page stays light under the dark preference, citing the render', () => {
    const result = auditRenderedChecks({ measurements: [{ ...fixture('states-1440-dark'), targetId: 'states-dark' }], checks: THEMED, locale: 'ja' });
    expect(result.targets[0]!.theme).toBe('dark');
    const dark = result.results.filter((r) => r.checkId.startsWith('theme-dark-'));
    expect(dark.map((r) => r.verdict)).toEqual(['NOT_APPLICABLE', 'NOT_APPLICABLE']);
    expect(dark[0]!.rationale).toContain('明るいまま');
    const cited = result.evidence.find((e) => e.id === dark[0]!.evidenceRefs[0])!;
    expect(cited).toMatchObject({ outcome: 'inapplicable', actual: { prefersDark: true, darkShare: 0.02 } });
  });

  it('asks for probe 4 and for the missing renders', () => {
    const old = auditRenderedChecks({ measurements: [{ ...fixture('states-1440'), targetId: 'old' }], checks: THEMED });
    expect(old.results.filter((r) => r.checkId.startsWith('theme-')).map((r) => r.verdict)).toEqual(['NOT_VERIFIED', 'NOT_VERIFIED', 'NOT_VERIFIED']);
    expect(old.results.find((r) => r.checkId === 'theme-dark-text-contrast')!.rationale).toContain('probe 3');
    expect(old.next.join(' ')).toContain('run probe 4');
    const light = auditRenderedChecks({ measurements: [renders('good')[0]!], checks: THEMED, locale: 'ko' });
    expect(light.next.join(' ')).toContain("colorScheme: 'dark'");
    expect(light.next.join(' ')).toContain("forcedColors: 'active'");
    // The default checks alone say nothing about themes.
    expect(auditRenderedChecks({ measurements: renders('good') }).next.join(' ')).not.toContain('forced-colors');
  });

});

describe('validate_design_audit_result with theme targets', () => {
  const targets: AuditTarget[] = [
    { id: 'light', surface: 'global', viewport: { width: 1440, height: 900 }, theme: 'light' },
    { id: 'dark', surface: 'global', viewport: { width: 1440, height: 900 }, theme: 'dark' },
    { id: 'contrast', surface: 'global', viewport: { width: 1440, height: 900 }, theme: 'high-contrast' },
  ];
  const plan = { includeGroups: ['themes'] as const };

  it('accepts each check on its own theme and NOT_APPLICABLE on the others, and reports the themes as covered', () => {
    const body = validateDesignAuditResult(wellFormedAudit(repo, { ...plan, includeGroups: [...plan.includeGroups] }, targets), repo);
    expect(body.issues).toEqual([]);
    expect(body.coverage.scope.themes).toEqual(THEME_CHECK_IDS.map((checkId) => ({
      checkId, status: 'verified',
      themes: checkId === 'theme-forced-colors-focus' ? [{ theme: 'high-contrast', targetIds: ['contrast'] }] : [{ theme: 'dark', targetIds: ['dark'] }],
    })));
    // A plan without theme checks has no theme coverage at all.
    expect(validateDesignAuditResult(wellFormedAudit(repo, { includeGroups: ['layout'] }, targets), repo).coverage.scope.themes).toBeUndefined();
  });

  it('flags a theme finding on another render, on a target without a theme, and NOT_APPLICABLE for forced-colors focus on its own theme', () => {
    const input = wellFormedAudit(repo, { includeGroups: ['themes'] }, targets);
    const pass = (checkId: string, targetId: string) => {
      const result = input.results.find((r) => r.checkId === checkId && r.targetId === targetId)!;
      const dark = input.results.find((r) => r.checkId === checkId && r.verdict === 'PASS')!;
      Object.assign(result, { verdict: 'PASS', evidenceRefs: dark.evidenceRefs, rationale: 'Judged here.' });
    };
    // The evidence was gathered on the dark target; re-point it so only the theme scope is wrong.
    pass('theme-dark-text-contrast', 'light');
    for (const e of input.evidence) if (e.id.startsWith('dark:theme-dark-text-contrast')) e.targetId = 'light';
    Object.assign(input.results.find((r) => r.checkId === 'theme-forced-colors-focus' && r.targetId === 'contrast')!, { verdict: 'NOT_APPLICABLE', evidenceRefs: [], rationale: 'No.' });
    const body = validateDesignAuditResult(input, repo);
    const codes = body.issues.map((i) => `${i.code}:${i.checkId}:${i.targetId ?? ''}`);
    expect(codes).toContain('TARGET_THEME_OUT_OF_SCOPE:theme-dark-text-contrast:light');
    expect(codes).toContain('NOT_APPLICABLE_FOR_ALWAYS_CHECK:theme-forced-colors-focus:contrast');
    expect(body.issues.find((i) => i.code === 'NOT_APPLICABLE_FOR_ALWAYS_CHECK')!.message).toContain("theme 'high-contrast'");
    expect(body.results.find((r) => r.checkId === 'theme-dark-text-contrast' && r.targetId === 'light')!.verdict).toBe('NOT_VERIFIED');

    const unthemed = wellFormedAudit(repo, { includeGroups: ['themes'] }, [{ id: 'plain', surface: 'global', viewport: { width: 1440, height: 900 } }]);
    const flagged = validateDesignAuditResult(unthemed, repo);
    expect(flagged.issues.filter((i) => i.code === 'TARGET_THEME_REQUIRED').map((i) => i.checkId)).toEqual([...THEME_CHECK_IDS]);
    expect(flagged.results.every((r) => r.verdict === 'NOT_VERIFIED')).toBe(true);
  });

  it('warns for a theme with no verified target, and accepts a scopeExclusions entry for it', () => {
    const lightOnly = wellFormedAudit(repo, { includeGroups: ['themes'] }, [targets[0]!]);
    const body = validateDesignAuditResult(lightOnly, repo);
    expect(body.issues.filter((i) => i.code === 'THEME_NOT_VERIFIED').map((i) => `${i.checkId}:${i.severity}`)).toEqual(THEME_CHECK_IDS.map((id) => `${id}:warning`));
    expect(body.coverage.scope.themes!.map((item) => item.status)).toEqual(['not-verified', 'not-verified', 'not-verified']);
    expect(body.coverage.scope.state).toBe('partial');

    const excluded = validateDesignAuditResult({ ...lightOnly, scopeExclusions: THEME_CHECK_IDS.map((checkId) => ({ checkId, reason: 'The product ships one light theme and no dark mode.' })) }, repo);
    expect(excluded.issues.filter((i) => i.code === 'THEME_NOT_VERIFIED' || i.code.startsWith('SCOPE_EXCLUSION'))).toEqual([]);
    expect(excluded.coverage.scope.themes!.map((item) => item.status)).toEqual(['excluded', 'excluded', 'excluded']);
  });
});

describe('the themes group over MCP', () => {
  let client: Client;
  let server: ReturnType<typeof createWebStylebookServer>;
  beforeAll(async () => {
    server = createWebStylebookServer();
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    client = new Client({ name: 'themes', version: '0.0.0' });
    await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
  });
  afterAll(async () => { await client?.close(); await server?.close(); });

  for (const locale of ['en', 'ko', 'ja'] as const) {
    it(`audit_rendered_checks results validate against the themes plan and cover both themes (${locale})`, async () => {
      const called = await client.callTool({ name: 'audit_rendered_checks', arguments: { measurements: renders('defects'), screenshots: captures('defects'), checks: THEMED, locale } });
      expect(called.isError).toBeFalsy();
      const result = called.structuredContent as ReturnType<typeof auditRenderedChecks>;
      const plan = { includeGroups: [...themesPlan.includeGroups], locale };
      const planned = await client.callTool({ name: 'get_design_audit_plan', arguments: plan });
      const validated = await client.callTool({
        name: 'validate_design_audit_result',
        arguments: {
          plan, expectedPlanHash: (planned.structuredContent as { identity: { planHash: string } }).identity.planHash,
          targets: result.targets.map((t) => ({ id: t.targetId, surface: 'global', viewport: t.viewport, theme: t.theme })),
          evidence: result.evidence, results: result.results,
        },
      });
      expect(validated.isError).toBeFalsy();
      const body = validated.structuredContent as ReturnType<typeof validateDesignAuditResult>;
      // The three renders are all 1440px wide, so only the no-horizontal-scroll bands are left open.
      expect(body.issues.filter((i) => i.checkId && (THEMED as string[]).includes(i.checkId)).map((i) => `${i.code}:${i.checkId}`)).toEqual(['VIEWPORT_RANGE_NOT_VERIFIED:no-horizontal-scroll']);
      const verdict = (checkId: string, targetId: string) => body.results.find((r) => r.checkId === checkId && r.targetId === targetId)?.verdict;
      expect(verdict('theme-dark-text-contrast', 'defects-dark')).toBe('FIX_NOW');
      expect(verdict('theme-dark-color-scheme', 'defects-dark')).toBe('RISK');
      expect(verdict('theme-forced-colors-focus', 'defects-forced')).toBe('FIX_NOW');
      expect(body.coverage.scope.themes!.map((item) => `${item.checkId}:${item.status}`)).toEqual(THEME_CHECK_IDS.map((id) => `${id}:verified`));
      const text = (validated.content as Array<{ type: string; text: string }>)[0]!.text;
      expect(text).toContain({ en: 'Themes', ko: '테마', ja: 'テーマ' }[locale]);
    });
  }

  it('names the themes group in the audit plan tool and the probe 4 renders in audit_rendered_checks', async () => {
    const { tools } = await client.listTools();
    expect(tools.find((tool) => tool.name === 'get_design_audit_plan')!.description).toContain('"themes"');
    expect(tools.find((tool) => tool.name === 'audit_rendered_checks')!.description).toContain('forced-colors: active');
  });
});
