// Reviewer tests for the craft change: the audit contract round trip over MCP, the opt-in group, three-language
// reach of the planning tools, and the result budget in a worst case the shipped benchmark does not build.
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { CatalogRepository } from '../src/catalog/repository.js';
import { createWebStylebookServer } from '../src/server.js';
import { planDesignAudit } from '../src/audit/planner.js';
import { CRAFT_CHECK_IDS } from '../src/craft/checks.js';
import { CRAFT_AUDIT_BUDGET_BYTES, auditRenderedCraft, renderCraftAudit } from '../src/craft/evaluate.js';
import { craftGuide } from '../src/craft/guide.js';
import { zCraftMeasurement } from '../src/craft/schema.js';
import type { CraftMeasurement } from '../src/craft/types.js';

const repo = CatalogRepository.load();
const fixture = (name: string): CraftMeasurement => JSON.parse(readFileSync(new URL(`./fixtures/craft/${name}.json`, import.meta.url), 'utf8'));
const pair = (page: string) => [390, 1440].map((width) => ({ ...fixture(`${page}-${width}`), targetId: `${page}-${width}` }));
const PAGES = ['content-before', 'content-after', 'dashboard-before', 'dashboard-after'] as const;

describe('craft audit contract over MCP', () => {
  let client: Client;
  let server: ReturnType<typeof createWebStylebookServer>;
  beforeAll(async () => {
    server = createWebStylebookServer();
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    client = new Client({ name: 'review-craft', version: '0.0.0' });
    await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
  });
  afterAll(async () => { await client?.close(); await server?.close(); });

  for (const page of PAGES) for (const locale of ['en', 'ko', 'ja'] as const) {
    it(`validates ${page} (${locale}) through both tools with no craft issue`, async () => {
      const audit = await client.callTool({ name: 'audit_rendered_craft', arguments: { measurements: pair(page), pageRole: page.startsWith('content') ? 'marketing-landing' : 'dashboard', locale } });
      expect(audit.isError).toBeFalsy();
      const result = audit.structuredContent as { evidence: unknown[]; results: Array<{ checkId: string; targetId: string }>; targets: Array<{ targetId: string; viewport: { width: number; height: number } }> };
      expect(result.results).toHaveLength(2 * CRAFT_CHECK_IDS.length);
      const plan = { includeGroups: ['craft'], locale };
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
      const body = validated.structuredContent as { valid: boolean; issues: unknown[] };
      expect(body.issues).toEqual([]);
      expect(body.valid).toBe(true);
    });
  }

  it('leaves no craft issue when the craft group rides along with the default groups', async () => {
    const result = auditRenderedCraft({ measurements: pair('content-before'), pageRole: 'marketing-landing' });
    const plan = { includeGroups: ['build', 'layout', 'fidelity', 'content', 'behavior', 'principles', 'docs', 'anti-patterns', 'craft'] };
    const planned = await client.callTool({ name: 'get_design_audit_plan', arguments: plan });
    const planHash = (planned.structuredContent as { identity: { planHash: string } }).identity.planHash;
    const validated = await client.callTool({
      name: 'validate_design_audit_result',
      arguments: { plan, expectedPlanHash: planHash, targets: result.targets.map((t) => ({ id: t.targetId, surface: 'global', viewport: t.viewport })), evidence: result.evidence, results: result.results },
    });
    const issues = (validated.structuredContent as { issues: Array<{ checkId?: string; code: string }> }).issues;
    expect(issues.filter((i) => i.checkId?.startsWith('craft-'))).toEqual([]);
  });
});

describe('craft reach and languages', () => {
  it('serves every foundation and check of the guide in ko and ja without falling back to English', () => {
    const en = craftGuide('en');
    for (const locale of ['ko', 'ja'] as const) {
      const guide = craftGuide(locale);
      guide.foundations.forEach((entry, i) => {
        expect(entry.name).not.toBe(en.foundations[i]!.name);
        expect(entry.principle).not.toBe(en.foundations[i]!.principle);
      });
      guide.checks.forEach((check, i) => {
        expect(check.criterion).not.toBe(en.checks[i]!.criterion);
        expect(check.fix).not.toBe(en.checks[i]!.fix);
      });
      guide.steps.forEach((step, i) => expect(step).not.toBe(en.steps[i]));
    }
  });

  it('refuses the craft group in a revision-preservation plan', () => {
    expect(() => planDesignAudit({ includeGroups: ['craft', 'structure', 'behavior'], revisionPreservation: true }, repo)).toThrow(/revisionPreservation/);
  });

  it('accepts what the probe returns for every fixture and the tool accepts two measurements without targetId', () => {
    for (const page of PAGES) for (const width of [390, 1440]) expect(zCraftMeasurement.safeParse(fixture(`${page}-${width}`)).success).toBe(true);
    const result = auditRenderedCraft({ measurements: [fixture('content-after-390'), fixture('content-after-1440')] });
    expect(result.targets.map((t) => t.targetId)).toEqual(['viewport-390', 'viewport-1440']);
  });
});

describe('craft result budget', () => {
  // Worst case the benchmark does not build: two targets with different findings on every measured check, each finding
  // long, Japanese text, three references with every metric outside.
  const worst = (width: number, salt: string): CraftMeasurement => {
    const base = fixture('content-before-1440');
    const longSel = (i: number) => `div.${salt}section${i}aaaaaaaaaaaaaaaaa > div.${salt}wrapper${i}bbbbbbbbbbbbbbb > p.${salt}text${i}cccccccccccccccc`;
    return {
      ...base,
      viewport: { width, height: 900 },
      page: { ...base.page, overflowX: 40 },
      styles: Array.from({ length: 30 }, (_, i) => ({
        size: 13 + i * 3, weight: 400 + (i % 3) * 100, family: `Family ${salt} ${i}`, ls: i % 2 ? 0.2 : -0.2, lh: i % 2 ? 3 : 0.8, caps: i % 5 === 0,
        mono: false, script: (i % 3 === 0 ? 'hangul' : 'latin') as 'hangul' | 'latin', role: (['heading', 'body', 'label'] as const)[i % 3]!, count: 2, chars: 200, multiLine: 2, sample: longSel(i),
      })),
      faces: Array.from({ length: 24 }, (_, i) => ({
        script: (i % 2 ? 'hangul' : 'latin') as 'hangul' | 'latin', face: `Face ${salt} ${i} Extra Long Family Name`, system: true, defaultFace: true, weights: [400, 700], available: [400],
        synthesized: ['700', 'italic'], roles: ['heading', 'body'] as Array<'heading' | 'body'>, chars: 300,
      })),
      scriptPairs: Array.from({ length: 6 }, (_, i) => ({ latin: `Latin ${salt} ${i}`, cjk: `CJK ${salt} ${i}`, script: 'hangul' as const, weight: 400 + i * 100, heightRatio: 2, stemRatio: 3, sample: 'x' })),
      lines: Array.from({ length: 16 }, (_, i) => ({ kind: 'mid-word' as const, sel: longSel(i), text: '지금 바로 무료로 시작하세요 지금 바로 무료로 시작하세요 지금 바로', lines: 3, heading: true })),
      collisions: Array.from({ length: 8 }, (_, i) => ({ sel: longSel(i), overlap: 9, size: 72 })),
      color: { neutral: 0.2, image: 0.1, hues: Array.from({ length: 8 }, (_, i) => ({ hue: i * 45, area: 0.1, text: 0.1, status: false, where: [longSel(i)] })) },
      spacing: Array.from({ length: 40 }, (_, i) => [3 + i * 1.5, 2] as [number, number]),
      icons: Array.from({ length: 12 }, (_, i) => ({ mode: (i % 2 ? 'stroke' : 'fill') as 'stroke' | 'fill', size: 12 + i * 2, stroke: 1 + i * 0.5, count: 3, sample: longSel(i) })),
      images: Array.from({ length: 8 }, (_, i) => ({ treatment: `r-l filter:grayscale contrast brightness ${salt}${i} shadow border`, count: 2, sample: longSel(i) })),
      figures: Array.from({ length: 6 }, (_, i) => ({ sel: longSel(i), fonts: ['Comic Sans MS', `Other ${salt} ${i}`], hues: [10, 100, 190, 280] })),
      decorations: Array.from({ length: 10 }, (_, i) => ({ sel: longSel(i), w: 400, h: 400, kind: 'aria-hidden' as const })),
      limits: [],
    } as CraftMeasurement;
  };

  // Before the runtime shortening this case reached 20,638 bytes; the 16 KiB budget the docs state now holds at runtime.
  it('stays under 16 KiB for the whole tool result in the worst case', () => {
    let max = 0;
    for (const locale of ['en', 'ko', 'ja'] as const) {
      const references = ['a', 'b', 'c'].map((name) => ({ name: `reference-${name}`, measurements: [fixture('content-after-390'), fixture('content-after-1440')] }));
      const result = auditRenderedCraft({ measurements: [{ ...worst(390, 'p'), targetId: 'home-390' }, { ...worst(1440, 'q'), targetId: 'home-1440' }], reference: references, locale, pageRole: 'marketing-landing' });
      const bytes = Buffer.byteLength(JSON.stringify({ content: [{ type: 'text', text: renderCraftAudit(result) }], structuredContent: result }));
      max = Math.max(max, bytes);
    }
    expect(max).toBeLessThan(CRAFT_AUDIT_BUDGET_BYTES);
  });

  // Every result carries its targetId, so the budget is stated for ids of 64 characters or fewer; evidence ids and
  // "same as" pointers use a short form past 32, and echoed probe limits and reference names are clipped.
  it('stays under 16 KiB with 64-character targetIds, ten 200-character probe limits and 120-character reference names', () => {
    const limits = Array.from({ length: 10 }, (_, i) => `limit ${i} `.padEnd(200, 'L'));
    const references = ['a', 'b', 'c'].map((name) => ({ name: name.padEnd(120, 'n'), measurements: [fixture('content-after-390'), fixture('content-after-1440')] }));
    for (const page of ['content-before', 'dashboard-before'])
      for (const locale of ['en', 'ko', 'ja'] as const) {
        const measurements = [390, 1440].map((w) => ({ ...fixture(`${page}-${w}`), targetId: `https://example.com/${page}/${w}`.padEnd(64, '-'), limits }));
        const result = auditRenderedCraft({ measurements, reference: references, locale, pageRole: 'marketing-landing' });
        const bytes = Buffer.byteLength(JSON.stringify({ content: [{ type: 'text', text: renderCraftAudit(result) }], structuredContent: result }));
        expect(bytes, `${page} ${locale}`).toBeLessThan(CRAFT_AUDIT_BUDGET_BYTES);
        expect(result.evidence.every((e) => e.id.length <= 64), `${page} ${locale}`).toBe(true);
        const repeated = result.results.find((r) => r.targetId === measurements[1]!.targetId && r.checkId === 'craft-type-synthesis')!;
        expect(repeated.rationale, `${page} ${locale}`).not.toContain('example.com');
      }
  });

  it('points repeated findings and fixes at a target the reader can tell apart, even when two share a viewport', () => {
    const long = (name: string) => `https://example.com/${name}`.padEnd(160, '-');
    const pair = [{ ...fixture('content-before-390'), targetId: long('a') }, { ...fixture('content-before-390'), targetId: long('b') }];
    const result = auditRenderedCraft({ measurements: pair, locale: 'en', pageRole: 'marketing-landing' });
    const second = result.results.filter((r) => r.targetId === long('b'));
    expect(second.map((r) => r.rationale)).toContain('Same findings as 390×900 #1.');
    expect(second.filter((r) => r.verdict === 'FIX_NOW').map((r) => r.remediation)).toContain('Same fix as 390×900 #1.');
    expect(renderCraftAudit(result)).not.toContain('Same findings as');
  });
});
