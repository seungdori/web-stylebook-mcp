// Reviewer re-check of the craft fixes: what the coverage guard discards, long target ids, and the text fallback.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CatalogRepository } from '../src/catalog/repository.js';
import { validateDesignAuditResult, type AuditEvidence } from '../src/audit/evaluator.js';
import { planDesignAudit } from '../src/audit/planner.js';
import { auditRenderedCraft, renderCraftAudit } from '../src/craft/evaluate.js';
import type { CraftMeasurement, CraftTextStyle } from '../src/craft/types.js';

const repo = CatalogRepository.load();
const fixture = (name: string): CraftMeasurement => JSON.parse(readFileSync(new URL(`./fixtures/craft/${name}.json`, import.meta.url), 'utf8'));
const style = (over: Partial<CraftTextStyle>): CraftTextStyle => ({
  size: 16, weight: 400, family: 'Inter', ls: 0, lh: 1.7, caps: false, mono: false, script: 'hangul', role: 'body', count: 1, chars: 200, multiLine: 1, sample: 'main > p', ...over,
});
const midWord = { kind: 'mid-word' as const, sel: 'main > h1', text: '지금 바로 무료로 시 / 작하세요', lines: 3, heading: true };
const verdict = (m: CraftMeasurement, id: string) => auditRenderedCraft({ measurements: [m] }).results.find((r) => r.checkId === id)!.verdict;

describe('coverage guard', () => {
  it('keeps a Korean mid-word break and sideways scroll it observed on a short page', () => {
    // A sign-in screen with about 100 characters: the probe saw the broken heading and the 500px overflow.
    const short = { ...fixture('content-after-390'), styles: [style({ size: 40, role: 'heading', chars: 20, lh: 1.3, ls: -0.02, sample: 'main > h1' }), style({ chars: 80 })], lines: [midWord], page: { ...fixture('content-after-390').page, overflowX: 500, hiddenChars: 0 } };
    expect(verdict(short, 'craft-line-breaks')).toBe('FIX_NOW');
  });

  it('keeps observed findings when a hidden menu holds more text than the page shows', () => {
    // 600 visible characters beside an opacity-0 navigation drawer of 1300 characters.
    const base = fixture('content-after-390');
    const m = { ...base, styles: [style({ size: 40, role: 'heading', chars: 100, lh: 1.3, ls: -0.02, sample: 'main > h1' }), style({ chars: 500 })], lines: [midWord], page: { ...base.page, hiddenChars: 1300 } };
    expect(verdict(m, 'craft-line-breaks')).toBe('FIX_NOW');
  });
});

describe('long target ids', () => {
  it('give distinct, valid evidence ids to two long targetIds that share a prefix', () => {
    const prefix = `checkout-${'x'.repeat(140)}`;
    const ids = [`${prefix}-390`, `${prefix}-1440`];
    const result = auditRenderedCraft({ measurements: [{ ...fixture('content-after-390'), targetId: ids[0] }, { ...fixture('content-after-1440'), targetId: ids[1] }] });
    const evidenceIds = result.evidence.map((e) => String(e.id));
    expect(new Set(evidenceIds).size).toBe(evidenceIds.length);
    expect(Math.max(...evidenceIds.map((id) => id.length))).toBeLessThanOrEqual(160);
    const planInput = { includeGroups: ['craft' as const] };
    const plan = planDesignAudit(planInput, repo);
    const validated = validateDesignAuditResult({
      plan: planInput, expectedPlanHash: plan.identity.planHash,
      targets: result.targets.map((t) => ({ id: t.targetId, surface: 'global' as const, viewport: t.viewport })),
      evidence: result.evidence as unknown as AuditEvidence[], results: result.results,
    }, repo);
    expect(validated.issues).toEqual([]);
  });
});

describe('text fallback', () => {
  it('words the fonts-loading marker in the requested language', () => {
    for (const locale of ['ko', 'ja'] as const) {
      const result = auditRenderedCraft({ measurements: [{ ...fixture('content-before-390'), fontsReady: false }], locale });
      expect(renderCraftAudit(result), locale).not.toContain('fonts loading');
    }
  });
});
