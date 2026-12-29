// Craft: the techniques that make a page look finished (src/foundations/craft.ts), measured on the rendered page by the
// craft probe and judged by audit_rendered_craft. The fixtures under tests/fixtures/craft are probe measurements of the
// pages in tests/fixtures/craft/pages, taken with scripts/craft-measure.mjs in headless Chrome at 390 and 1440px.
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { CatalogRepository } from '../src/catalog/repository.js';
import { createWebStylebookServer } from '../src/server.js';
import { validateDesignAuditResult, type AuditEvidence } from '../src/audit/evaluator.js';
import { planDesignAudit } from '../src/audit/planner.js';
import { planDesignPrinciples } from '../src/design-principles/planner.js';
import { planDesignImprovement } from '../src/foundations/planner.js';
import { FOUNDATIONS, validateFoundations } from '../src/foundations/catalog.js';
import { CRAFT_FOUNDATIONS } from '../src/foundations/craft.js';
import { startUiDesign } from '../src/start/start-ui-design.js';
import { CRAFT_CHECK_IDS, CRAFT_CHECKS } from '../src/craft/checks.js';
import {
  CRAFT_AUDIT_BUDGET_BYTES, CRAFT_BANDS, auditRenderedCraft, compareWithReferences, familyName, renderCraftAudit, sizeSteps, spacingStats,
} from '../src/craft/evaluate.js';
import {
  CRAFT_LINE_BANDS, clusterHues, hueDistance, inUnicodeRange, isHangul, isKana, oklchOf, rightmostRun, scriptCounts, scriptOf, splitLines, wordsOn,
} from '../src/craft/probe.js';
import { zCraftMeasurement } from '../src/craft/schema.js';
import { craftGuide } from '../src/craft/guide.js';
import type { CraftMeasurement } from '../src/craft/types.js';

const repo = CatalogRepository.load();
const fixture = (name: string): CraftMeasurement => JSON.parse(readFileSync(new URL(`./fixtures/craft/${name}.json`, import.meta.url), 'utf8'));
const pair = (page: string) => [390, 1440].map((width) => ({ ...fixture(`${page}-${width}`), targetId: `${page}-${width}` }));
const verdicts = (page: string, pageRole: 'marketing-landing' | 'dashboard') => {
  const result = auditRenderedCraft({ measurements: pair(page), pageRole });
  return Object.fromEntries(result.targets.map((target) => [target.targetId.replace(`${page}-`, ''),
    Object.fromEntries(result.results.filter((r) => r.targetId === target.targetId).map((r) => [r.checkId, r.verdict]))]));
};

describe('craft probe helpers', () => {
  it('count scripts and pick the dominant one', () => {
    expect(scriptCounts('Design 디자인 デザイン 設計')).toEqual({ latin: 6, hangul: 3, kana: 4, han: 2 });
    expect(scriptOf(scriptCounts('지금 바로 시작하세요'))).toBe('hangul');
    expect(scriptOf(scriptCounts('AI 에이전트'))).toBe('hangul');
    expect(scriptOf(scriptCounts('Design system 디자인'))).toBe('latin');
    expect(scriptOf(scriptCounts('Design 디자인 시스템'))).toBe('mixed');
    expect(scriptOf(scriptCounts('今すぐ始める'))).toBe('kana');
    expect(scriptOf(scriptCounts('2026'))).toBe('other');
    expect(isHangul('한')).toBe(true);
    expect(isHangul('a')).toBe(false);
    // The katakana middle dot separates Korean words too; it is punctuation, not kana.
    expect(isKana('ア')).toBe(true);
    expect(isKana('ー')).toBe(true);
    expect(isKana('・')).toBe(false);
    expect(scriptCounts('이사・운반').kana).toBe(0);
  });

  it('measure color in OKLCH and cluster hues around the wheel', () => {
    expect(oklchOf(255, 255, 255).c).toBeLessThan(0.001);
    expect(oklchOf(255, 255, 255).l).toBeCloseTo(1, 3);
    expect(oklchOf(255, 0, 0).h).toBeCloseTo(29.2, 0);
    expect(oklchOf(0x2f, 0x6b, 0xff).c).toBeGreaterThan(0.15);
    expect(oklchOf(0xf3, 0xf0, 0xe9).c).toBeLessThan(0.06);
    expect(hueDistance(350, 10)).toBe(20);
    const clusters = clusterHues([{ hue: 355, weight: 1 }, { hue: 5, weight: 3 }, { hue: 200, weight: 2 }], 20);
    expect(clusters.map((c) => [Math.round(c.hue), c.members.length])).toEqual([[5, 2], [200, 1]]);
  });

  it('split laid-out characters into lines and tell a break between words from one inside a word', () => {
    const box = (ch: string, left: number, top: number) => ({ ch, left, right: left + 10, top, bottom: top + 20 });
    const lines = splitLines([box('지', 0, 0), box('금', 10, 0), { ch: ' ' }, box('바', 30, 0), box('로', 40, 0), box('시', 0, 30), box('작', 10, 30)]);
    expect(lines.map((line) => line.text)).toEqual(['지금 바로', '시작']);
    expect(lines[1]!.breakBefore).toEqual({ prev: '로', next: '시', space: false });
    const spaced = splitLines([box('a', 50, 0), { ch: ' ' }, box('b', 0, 30)]);
    expect(spaced[1]!.breakBefore).toMatchObject({ space: true });
    expect(splitLines([box('x', 0, 0), box('²', 10, -5)]).length).toBe(1);
    expect(wordsOn('of the way')).toBe(3);
    expect(wordsOn('들려주세요.')).toBe(1);
    expect(wordsOn('始める')).toBe(3);
  });

  it('read unicode-range and the right stem of a glyph row', () => {
    expect(inUnicodeRange('U+0000-00FF, U+AC00-D7A3', 0xd55c)).toBe(true);
    expect(inUnicodeRange('U+0000-00FF', 0xd55c)).toBe(false);
    expect(inUnicodeRange('U+4??', 0x4a0)).toBe(true);
    const row = new Uint8ClampedArray(10 * 4);
    for (const x of [1, 2, 6, 7, 8]) row[x * 4 + 3] = 255;
    expect(rightmostRun(row, 10, 0)).toBe(3);
  });
});

describe('the shipped probe', () => {
  it('is one self-contained expression and the Playwright wrapper evaluates it', async () => {
    const { craftProbeSource, craftProbePlaywrightSource, CRAFT_PROBE_URI } = await import('../dist/craft/probe.js');
    const source: string = craftProbeSource();
    expect(() => new Function(`return ${source}`)).not.toThrow();
    expect(source).not.toMatch(/\b(?:import|require|export)\b|__name\(/);
    expect(source).toContain('webstylebook.craft-measure.v1');
    // Probe 2 measures UX too (measurement.ux, judged by audit_rendered_ux), so one run serves both audits;
    // probe 3 adds overflow culprits, text contrast and focus changes for audit_rendered_checks.
    expect(Buffer.byteLength(source)).toBeLessThan(72 * 1024);
    for (const part of ["probeVersion: '4'", 'overflowBy', 'unknownSamples', 'focusVisible', 'getAnimations', '(forced-colors: active)']) expect(source, part).toContain(part);
    expect(craftProbePlaywrightSource()).toMatch(/^async \(page\) => page\.evaluate\(/);
    expect(CRAFT_PROBE_URI).toBe('webstylebook://craft/probe.js');
  });
});

describe('craft foundations and checks', () => {
  it('give every craft entry checks, every check one entry, and all of it in three languages', () => {
    expect(validateFoundations(repo)).toEqual([]);
    expect(CRAFT_FOUNDATIONS.map((entry) => entry.id)).toEqual(['type-pairing', 'size-tracking-leading', 'size-contrast', 'line-breaking', 'color-spacing-restraint', 'asset-consistency', 'reference-calibration']);
    expect(CRAFT_FOUNDATIONS.flatMap((entry) => entry.checks)).toEqual([...CRAFT_CHECK_IDS]);
    for (const check of CRAFT_CHECKS) for (const field of [check.criterion, check.why, check.fix]) for (const lang of ['en', 'ko', 'ja'] as const) expect(field[lang].trim()).not.toBe('');
    const broken = structuredClone(FOUNDATIONS);
    broken.find((entry) => entry.id === 'type-pairing')!.checks = ['craft-type-faces', 'craft-made-up'];
    broken.find((entry) => entry.id === 'semantic-color')!.checks = ['craft-tracking'];
    const errors = validateFoundations(repo, broken);
    expect(errors).toEqual(expect.arrayContaining([
      'type-pairing unknown craft check craft-made-up', 'semantic-color lists checks but is not a craft entry',
      'craft check craft-type-synthesis belongs to no craft entry',
    ]));
  });

  it('are reachable from the improvement plan by category and from the design principle plan by related principle', () => {
    const plan = planDesignImprovement({ category: 'craft', locale: 'ko', limit: 12 });
    expect(plan.foundations.map((entry) => entry.id)).toEqual(CRAFT_FOUNDATIONS.map((entry) => entry.id));
    expect(plan.foundations[0]!.name).toBe('글꼴 짝짓기와 문자 조화');
    const principles = planDesignPrinciples({ principleIds: ['deliberate-type-scale', 'relational-spacing'], locale: 'ja' }, repo);
    expect(principles.craft?.map((entry) => entry.foundationId)).toEqual(['type-pairing', 'size-tracking-leading', 'size-contrast', 'color-spacing-restraint']);
    expect(principles.guidance.at(-1)).toContain('audit_rendered_craft');
    expect(planDesignPrinciples({ principleIds: ['recoverable-actions'] }, repo).craft).toBeUndefined();
  });

  it('keep the craft audit out of the next calls of a new page, and the craft audit group opt-in', () => {
    const start = startUiDesign({ productDescription: 'A long-form article on a publishing site', productType: 'content-editorial', pageRole: 'blog-article', locale: 'ko' }, repo);
    expect(start.next.map((step) => step.tool)).toEqual(['compose_design_tokens', 'get_ui_state_plan', 'audit_copy']);
    const plan = planDesignAudit({ includeGroups: ['craft'], locale: 'ko' }, repo);
    expect(plan.checks.map((check) => check.id)).toEqual([...CRAFT_CHECK_IDS]);
    expect(plan.checks.find((check) => check.id === 'craft-line-breaks')).toMatchObject({ groupId: 'craft', severity: 'major', evidenceTypes: ['computed-style'] });
    expect(planDesignAudit({}, repo).checks.some((check) => check.groupId === 'craft')).toBe(false);
  });
});

describe('audit_rendered_craft on the fixtures', () => {
  it('finds every planted defect of the content page at both widths', () => {
    const before = verdicts('content-before', 'marketing-landing');
    for (const width of ['390', '1440']) {
      expect(before[width]).toMatchObject({
        'craft-type-faces': 'RISK', 'craft-type-synthesis': 'FIX_NOW', 'craft-type-script-match': 'RISK', 'craft-tracking': 'RISK',
        'craft-leading': 'FIX_NOW', 'craft-size-scale': 'RISK', 'craft-line-breaks': 'FIX_NOW', 'craft-heading-last-line': 'RISK', 'craft-color-restraint': 'RISK',
        'craft-spacing-scale': 'RISK', 'craft-icon-consistency': 'RISK', 'craft-image-treatment': 'RISK', 'craft-figure-match': 'RISK',
        'craft-decoration-purpose': 'NOT_VERIFIED', 'craft-reference-match': 'NOT_VERIFIED',
      });
    }
  });

  it('passes the fixed content page on every measured check', () => {
    for (const checks of Object.values(verdicts('content-after', 'marketing-landing'))) {
      expect(Object.entries(checks).filter(([, v]) => v === 'RISK' || v === 'FIX_NOW')).toEqual([]);
      expect(checks['craft-type-synthesis']).toBe('PASS');
      expect(checks['craft-line-breaks']).toBe('PASS');
      expect(checks['craft-heading-last-line']).toBe('PASS');
    }
  });

  it('finds the planted defects of the dense product screen, leaves status colors alone, and passes its fix', () => {
    const before = verdicts('dashboard-before', 'dashboard');
    expect(before['390']).toMatchObject({ 'craft-tracking': 'RISK', 'craft-size-scale': 'RISK', 'craft-line-breaks': 'FIX_NOW', 'craft-color-restraint': 'RISK', 'craft-icon-consistency': 'RISK', 'craft-type-faces': 'PASS' });
    const hues = fixture('dashboard-before-390').color.hues;
    expect(hues.filter((h) => h.status).length).toBeGreaterThan(0);
    for (const checks of Object.values(verdicts('dashboard-after', 'dashboard'))) {
      expect(Object.entries(checks).filter(([, v]) => v === 'RISK' || v === 'FIX_NOW')).toEqual([]);
    }
  });

  it('names what it found, points repeated findings to the first viewport and stays within its budget', () => {
    const result = auditRenderedCraft({ measurements: pair('content-before'), locale: 'ko', pageRole: 'marketing-landing' });
    const lineBreaks = result.results.filter((r) => r.checkId === 'craft-line-breaks');
    expect(lineBreaks[1]!.rationale).toContain('지금 바로 무료로 시 / 작하세요');
    const headingLast = result.results.filter((r) => r.checkId === 'craft-heading-last-line');
    expect(headingLast[0]!.rationale).toContain('body > h3: 마지막 줄 "고르세요", 가장 긴 줄의 36%, 낱말 하나, balance 없음');
    expect(result.fixes['craft-heading-last-line']).toContain('word-break: keep-all');
    const synthesis = result.results.filter((r) => r.checkId === 'craft-type-synthesis');
    expect(synthesis[1]!.rationale).toBe('content-before-390와 같은 결과입니다.');
    expect(synthesis[0]!.remediation).toContain('font-synthesis: none');
    expect(result.fixes['craft-type-synthesis']).toBeUndefined();
    expect(result.fixes['craft-tracking']).toBeDefined();
    expect(renderCraftAudit(result)).toContain('FIX_NOW: type-synthesis, leading, line-breaks');
    const references = ['dashboard-before', 'content-after', 'dashboard-after'].map((name) => ({ name, measurements: pair(name) }));
    for (const locale of ['en', 'ko', 'ja'] as const) {
      const full = auditRenderedCraft({ measurements: pair('content-before'), reference: references, locale, pageRole: 'marketing-landing' });
      const bytes = Buffer.byteLength(JSON.stringify({ content: [{ type: 'text', text: renderCraftAudit(full) }], structuredContent: full }));
      expect(bytes).toBeLessThan(CRAFT_AUDIT_BUDGET_BYTES * 0.95);
    }
  });

  it('counts a body background as the canvas and keeps Korean middle dots out of the kana faces', () => {
    const field = fixture('brand-field-1440');
    expect(field.color.hues[0]).toMatchObject({ area: expect.any(Number), status: false });
    expect(field.color.hues[0]!.area).toBeGreaterThan(0.9);
    expect(auditRenderedCraft({ measurements: [field], pageRole: 'marketing-landing' }).results.find((r) => r.checkId === 'craft-color-restraint')!.verdict).toBe('RISK');
    const after = fixture('content-after-1440');
    expect(after.faces.some((f) => f.script === 'kana')).toBe(false);
    expect(after.scriptPairs.every((p) => p.script === 'hangul')).toBe(true);
  });

  it('does not judge text it could not see', () => {
    const hidden = { ...fixture('content-after-1440'), page: { ...fixture('content-after-1440').page, hiddenChars: 5000 } };
    const result = auditRenderedCraft({ measurements: [hidden], locale: 'ko' });
    const byId = Object.fromEntries(result.results.map((r) => [r.checkId, r]));
    for (const id of ['craft-type-faces', 'craft-tracking', 'craft-leading', 'craft-size-scale', 'craft-line-breaks']) expect(byId[id]!.verdict, id).toBe('NOT_VERIFIED');
    expect(byId['craft-tracking']!.rationale).toContain('스크롤');
    expect(byId['craft-color-restraint']!.verdict).toBe('PASS');
  });

  it('marks fonts still loading as not verified rather than judging the fallback', () => {
    const loading = { ...fixture('content-before-390'), fontsReady: false };
    const result = auditRenderedCraft({ measurements: [loading] });
    const byId = Object.fromEntries(result.results.map((r) => [r.checkId, r]));
    expect(byId['craft-type-synthesis']!.verdict).toBe('NOT_VERIFIED');
    expect(byId['craft-line-breaks']!.verdict).toBe('NOT_VERIFIED');
    expect(byId['craft-color-restraint']!.verdict).toBe('RISK');
  });

  it('rejects an empty call and duplicate targets', () => {
    expect(() => auditRenderedCraft({ measurements: [] })).toThrow(/probe/);
    expect(() => auditRenderedCraft({ measurements: [{ ...fixture('content-after-390'), targetId: 'home' }, { ...fixture('content-after-1440'), targetId: 'home' }] })).toThrow(/unique/);
    expect(auditRenderedCraft({ measurements: [fixture('content-after-390'), fixture('content-after-390')] }).targets.map((t) => t.targetId)).toEqual(['viewport-390-1', 'viewport-390-2']);
  });

  it('gives evidence and results that validate_design_audit_result accepts for the craft group', () => {
    const result = auditRenderedCraft({ measurements: pair('dashboard-before'), pageRole: 'dashboard' });
    const planInput = { includeGroups: ['craft' as const] };
    const plan = planDesignAudit(planInput, repo);
    const targets = result.targets.map((t) => ({ id: t.targetId, surface: 'global' as const, viewport: { width: t.viewport.width, height: t.viewport.height } }));
    const validated = validateDesignAuditResult({ plan: planInput, expectedPlanHash: plan.identity.planHash, targets, evidence: result.evidence as unknown as AuditEvidence[], results: result.results }, repo);
    expect(validated.issues).toEqual([]);
    expect(validated.verdictCounts.FIX_NOW).toBe(2);
  });
});

describe('heading last lines', () => {
  const base = fixture('content-after-1440');
  const line = (share: number, words: number, missing: Array<'text-wrap: balance' | 'word-break: keep-all' | 'word-break: auto-phrase'> = []) =>
    ({ kind: 'heading-last' as const, sel: 'main > h2', text: 'x', lines: 2, heading: true, share, words, missing });
  const judge = (lines: CraftMeasurement['lines'], locale: 'en' | 'ko' | 'ja' = 'en', m: CraftMeasurement = base) =>
    auditRenderedCraft({ measurements: [{ ...m, lines }], locale }).results.filter((r) => r.checkId.startsWith('craft-heading-last-line') || r.checkId === 'craft-line-breaks');

  it('flags a last line under 30% of the longest, or one word under half of it, and leaves the line-breaks check alone', () => {
    expect(judge([line(0.29, 2)]).map((r) => r.verdict)).toEqual(['PASS', 'RISK']);
    expect(judge([line(0.3, 2)]).map((r) => r.verdict)).toEqual(['PASS', 'PASS']);
    expect(judge([line(0.49, 1)]).map((r) => r.verdict)).toEqual(['PASS', 'RISK']);
    expect(judge([line(0.5, 1)]).map((r) => r.verdict)).toEqual(['PASS', 'PASS']);
    expect(CRAFT_BANDS.headingLastShare).toBe(CRAFT_LINE_BANDS.headingLastShare);
    expect(CRAFT_BANDS.lastWordShare).toBe(CRAFT_LINE_BANDS.lastWordShare);
  });

  it('names the heading rules the heading lacks, in every language', () => {
    const missing = [line(0.2, 1, ['text-wrap: balance', 'word-break: keep-all'])];
    expect(judge(missing, 'en')[1]!.rationale).toContain('main > h2: last line "x", 20% of the longest, one word, no balance/keep-all');
    expect(judge(missing, 'ko')[1]!.rationale).toContain('main > h2: 마지막 줄 "x", 가장 긴 줄의 20%, 낱말 하나, balance·keep-all 없음');
    expect(judge(missing, 'ja')[1]!.rationale).toContain('main > h2: 最終行「x」、最長行の20%、語一つ、balance・keep-all なし');
    expect(judge([line(0.2, 1, ['word-break: auto-phrase'])], 'en')[1]!.rationale).toContain('one word, no auto-phrase');
  });

  // Japanese and Chinese have no spaces, so keep-all alone leaves a heading nowhere to break (the reviewer's 704px
  // overflow at 390px): the probe asks those headings for auto-phrase or <wbr>, and keeps keep-all for Korean.
  it('asks Japanese headings for auto-phrase or <wbr>, not keep-all', () => {
    const ja = fixture('ja-headings-390');
    expect(zCraftMeasurement.safeParse(ja).success).toBe(true);
    expect(ja.page.overflowX).toBe(0);
    const missing = Object.fromEntries(ja.lines.map((l) => [l.sel, l.missing]));
    expect(missing).toEqual({
      'body > h1.plain': ['text-wrap: balance', 'word-break: auto-phrase'],
      'body > h1.keep-all': ['text-wrap: balance', 'word-break: auto-phrase'],
      'body > h1.wbr': ['text-wrap: balance'],
    });
    const fix = auditRenderedCraft({ measurements: [ja], locale: 'ja' }).fixes['craft-heading-last-line']!;
    expect(fix).toContain('word-break: auto-phrase');
    expect(fix).toContain('<wbr>');
  });

  it('says when no heading wraps, and withholds the pass when the text was not measured', () => {
    const flat = { ...base, styles: base.styles.map((s) => ({ ...s, multiLine: 0 })) };
    expect(judge([], 'ko', flat)[1]).toMatchObject({ verdict: 'PASS', rationale: expect.stringContaining('여러 줄로 넘어가는 제목이 없습니다') });
    expect(judge([], 'en', { ...flat, page: { ...flat.page, hiddenChars: 5000 } })[1]!.verdict).toBe('NOT_VERIFIED');
    expect(judge([line(0.1, 1)], 'en', { ...base, fontsReady: false })[1]!.verdict).toBe('NOT_VERIFIED');
  });

  it('passes the line bands into the shipped probe and accepts only the current line kinds', async () => {
    const { craftProbeSource } = await import('../dist/craft/probe.js');
    expect(craftProbeSource()).toContain(`craftMeasure(document, window, ${JSON.stringify(CRAFT_LINE_BANDS)})`);
    expect(zCraftMeasurement.safeParse({ ...base, lines: [line(0.2, 1, ['text-wrap: balance'])] }).success).toBe(true);
    expect(zCraftMeasurement.safeParse({ ...base, lines: [{ ...line(0.2, 1), kind: 'unbalanced' }] }).success).toBe(false);
  });

  it('tells every language to set balance on headings, keep-all on Korean and <wbr> or auto-phrase on Japanese', () => {
    const entry = CRAFT_FOUNDATIONS.find((f) => f.id === 'line-breaking')!;
    for (const locale of ['en', 'ko', 'ja'] as const) {
      const principle = entry.principle[locale];
      expect(principle, locale).toContain('word-break: keep-all');
      expect(principle, locale).toContain('text-wrap: balance');
      expect(entry.decisions.some((d) => d.change[locale].includes('word-break: keep-all') && d.change[locale].includes('text-wrap: balance')), locale).toBe(true);
      expect(entry.decisions.some((d) => d.instead[locale].includes('<wbr>') && d.instead[locale].includes('word-break: auto-phrase')), locale).toBe(true);
      expect(CRAFT_CHECKS.find((c) => c.id === 'craft-heading-last-line')!.fix[locale], locale).toContain('word-break: auto-phrase');
    }
    expect(entry.checks).toEqual(['craft-line-breaks', 'craft-heading-last-line']);
  });
});

describe('reference comparison', () => {
  it('lists the values outside the references and skips script-bound values across scripts', () => {
    const page = fixture('content-before-1440');
    const comparison = compareWithReferences(page, [{ name: 'after', measurements: [fixture('content-after-1440')] }]);
    expect(comparison?.references).toEqual(['after @1440']);
    expect(comparison?.rows.find((row) => row.metric === 'accentHues')).toMatchObject({ outside: true });
    expect(compareWithReferences(page, [{ name: 'phone', measurements: [fixture('content-after-390')] }])).toBeNull();
  });
});

describe('band helpers', () => {
  it('group sizes into steps, count spacing on the grid and name families', () => {
    expect(sizeSteps([13, 14, 15, 16, 24, 64, 68.5])).toEqual([[13, 14, 15, 16], [24], [64, 68.5]]);
    expect(spacingStats([[8, 6], [16, 3], [7, 1]], 0.8)).toEqual({ total: 10, values: 2, gridShare: 0.9 });
    expect(familyName('SF Pro Display')).toBe(familyName('SF Pro Text'));
    expect(familyName('Inter Variable')).toBe('inter');
    expect(familyName('Geist Mono')).not.toBe(familyName('Geist'));
    expect(CRAFT_BANDS.cjkDisplayTracking[0]).toBeLessThan(0);
  });
});

describe('craft over MCP', () => {
  let client: Client;
  let server: ReturnType<typeof createWebStylebookServer>;
  beforeAll(async () => {
    server = createWebStylebookServer();
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    client = new Client({ name: 'craft-test', version: '0.0.0' });
    await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
  });
  afterAll(async () => { await client?.close(); await server?.close(); });

  it('serves the probe, its Playwright wrapper and the guide in three languages', async () => {
    const probe = await client.readResource({ uri: 'webstylebook://craft/probe.js' });
    expect(probe.contents[0]).toMatchObject({ mimeType: 'text/javascript' });
    expect(String(probe.contents[0]!.text)).toMatch(/^\(async \(\) => \{/);
    const playwright = await client.readResource({ uri: 'webstylebook://craft/probe-playwright.js' });
    expect(String(playwright.contents[0]!.text)).toMatch(/^async \(page\) =>/);
    const guide = JSON.parse(String((await client.readResource({ uri: 'webstylebook://craft/guide/ko' })).contents[0]!.text));
    expect(guide).toEqual(JSON.parse(JSON.stringify(craftGuide('ko'))));
    expect(guide.foundations).toHaveLength(7);
    expect(guide.checks).toHaveLength(CRAFT_CHECK_IDS.length);
    const manifest = JSON.parse(String((await client.readResource({ uri: 'webstylebook://manifest' })).contents[0]!.text));
    expect(manifest.craft).toMatchObject({ tool: 'audit_rendered_craft', probeUri: 'webstylebook://craft/probe.js', auditGroup: 'craft' });
  });

  it('judges measurements through the tool and rejects a measurement that is not the probe’s', async () => {
    const ok = await client.callTool({ name: 'audit_rendered_craft', arguments: { measurements: pair('dashboard-after'), pageRole: 'dashboard', locale: 'ja' } });
    expect(ok.isError).toBeFalsy();
    expect((ok.structuredContent as { results: unknown[] }).results).toHaveLength(2 * CRAFT_CHECK_IDS.length);
    const bad = await client.callTool({ name: 'audit_rendered_craft', arguments: { measurements: [{ ...fixture('dashboard-after-390'), schema: 'other' }] } });
    expect(bad.isError).toBe(true);
    const many = await client.callTool({ name: 'audit_rendered_craft', arguments: { measurements: [...pair('dashboard-after'), fixture('content-after-390')] } });
    expect(many.isError).toBe(true);
  });

  it('accepts every fixture against the measurement schema', () => {
    for (const name of ['content-before', 'content-after', 'dashboard-before', 'dashboard-after']) {
      for (const width of [390, 1440]) expect(zCraftMeasurement.safeParse(fixture(`${name}-${width}`)).success).toBe(true);
    }
  });
});
