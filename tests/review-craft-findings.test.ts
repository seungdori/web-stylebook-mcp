// Reviewer tests that pin defects found in the craft change. Each asserts the behavior the check's own criterion,
// the audit validator or the three-language requirement calls for, so the defects they found stay fixed.
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { CatalogRepository } from '../src/catalog/repository.js';
import { createWebStylebookServer } from '../src/server.js';
import { validateDesignAuditResult, type AuditEvidence } from '../src/audit/evaluator.js';
import { planDesignAudit } from '../src/audit/planner.js';
import { auditRenderedCraft } from '../src/craft/evaluate.js';
import type { CraftMeasurement, CraftTextStyle } from '../src/craft/types.js';

const repo = CatalogRepository.load();
const fixture = (name: string): CraftMeasurement => JSON.parse(readFileSync(new URL(`./fixtures/craft/${name}.json`, import.meta.url), 'utf8'));
const clean = () => fixture('content-after-1440');
const style = (over: Partial<CraftTextStyle>): CraftTextStyle => ({
  size: 16, weight: 400, family: 'Inter', ls: 0, lh: 1.6, caps: false, mono: false, script: 'latin', role: 'body', count: 1, chars: 200, multiLine: 1, sample: 'main > p', ...over,
});
const verdictOf = (m: CraftMeasurement, checkId: string, pageRole?: 'marketing-landing') =>
  auditRenderedCraft({ measurements: [m], ...(pageRole ? { pageRole } : {}) }).results.find((r) => r.checkId === checkId)!;
const validate = (m: CraftMeasurement) => {
  const result = auditRenderedCraft({ measurements: [m] });
  const planInput = { includeGroups: ['craft' as const] };
  const plan = planDesignAudit(planInput, repo);
  return validateDesignAuditResult({
    plan: planInput, expectedPlanHash: plan.identity.planHash,
    targets: result.targets.map((t) => ({ id: t.targetId, surface: 'global' as const, viewport: t.viewport })),
    evidence: result.evidence as unknown as AuditEvidence[], results: result.results,
  }, repo);
};

describe('craft verdicts the audit validator rejects', () => {
  it('does not answer an always-applicable check NOT_APPLICABLE when the page has no spacing values', () => {
    // checkSpacing returns NOT_APPLICABLE for an empty spacing list, but craft-spacing-scale is applicability "always".
    const validated = validate({ ...clean(), spacing: [] });
    expect(validated.issues).toEqual([]);
  });

  it('keeps evidence ids valid for the validate tool when targetId is long', async () => {
    const server = createWebStylebookServer();
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    const client = new Client({ name: 'review-craft-findings', version: '0.0.0' });
    await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
    try {
      const targetId = `home-${'x'.repeat(150)}`; // within the 160 characters the probe schema allows
      const audit = await client.callTool({ name: 'audit_rendered_craft', arguments: { measurements: [{ ...clean(), targetId }] } });
      expect(audit.isError).toBeFalsy();
      const result = audit.structuredContent as { evidence: unknown[]; results: unknown[] };
      const plan = { includeGroups: ['craft'] };
      const validated = await client.callTool({
        name: 'validate_design_audit_result',
        arguments: { plan, targets: [{ id: targetId, surface: 'global', viewport: { width: 1440, height: 900 } }], evidence: result.evidence, results: result.results },
      });
      expect(validated.isError, JSON.stringify(validated.content).slice(0, 300)).toBeFalsy();
    } finally { await client.close(); await server.close(); }
  });
});

describe('craft verdicts that contradict the check criteria', () => {
  it('does not flag open tracking on an all-caps display heading', () => {
    // Criterion of craft-tracking: "all caps and small text are open"; the foundation lists all-caps settings as an
    // exception that may need positive tracking. A 64px uppercase heading at +0.06em is flagged "> body" today.
    const m = { ...clean(), styles: [style({}), style({ size: 64, weight: 700, ls: 0.06, lh: 1.0, caps: true, role: 'heading', chars: 20, multiLine: 0, sample: 'main > h1' })] };
    expect(verdictOf(m, 'craft-tracking').verdict).toBe('PASS');
  });

  it('counts only heading sizes as near-duplicate heading sizes', () => {
    // Criterion of craft-size-scale: "no two heading sizes of 18px or more at the same weight are within 10%".
    const m = { ...clean(), styles: [style({ size: 18 }), style({ size: 19, role: 'label', chars: 40, multiLine: 0, sample: 'main > div.note' }), style({ size: 48, weight: 700, ls: -0.02, lh: 1.1, role: 'heading', chars: 30, sample: 'main > h1' })] };
    expect(verdictOf(m, 'craft-size-scale').verdict).toBe('PASS');
  });

  it('does not PASS the always checks on a measurement with no text at all', () => {
    // A page whose content had not rendered (or is revealed on scroll) measures nothing; PASS claims an observation.
    const empty = { ...clean(), styles: [], faces: [], scriptPairs: [], lines: [], collisions: [] };
    for (const id of ['craft-type-faces', 'craft-tracking', 'craft-leading', 'craft-size-scale']) expect(verdictOf(empty, id).verdict, id).not.toBe('PASS');
  });
});

describe('craft findings in Korean and Japanese', () => {
  it('words the findings of every check in the requested language', () => {
    const english = /lines overlap by|accent hues|chromatic fills cover|size steps|values cover|outlined and|stroke widths|treatments:|> body|mid-word|short-last|sizes: /;
    for (const locale of ['ko', 'ja'] as const) {
      const result = auditRenderedCraft({ measurements: [fixture('content-before-1440')], locale, pageRole: 'marketing-landing' });
      const mixed = result.results.filter((r) => english.test(r.rationale)).map((r) => r.checkId);
      expect(mixed, locale).toEqual([]);
    }
  });
});
