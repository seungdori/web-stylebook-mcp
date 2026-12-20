// UX exploration: the probe's `ux` measurement, audit_rendered_ux, symptoms in get_ux_principle_plan, the explore stage
// of the improvement plan, and the findings rules of validate_design_improvement_result. The fixtures under
// tests/fixtures/ux are probe-2 measurements of the pages in tests/fixtures/ux/pages, taken with
// scripts/craft-measure.mjs in headless Chrome at 390 and 1440px: checkout-defects plants one defect per signal,
// checkout-clean is the same checkout done right.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CatalogRepository } from '../src/catalog/repository.js';
import type { CraftMeasurement } from '../src/craft/types.js';
import { planDesignImprovement } from '../src/foundations/planner.js';
import { validateDesignImprovementResult } from '../src/improvement/evaluator.js';
import type { ImprovementResultInput } from '../src/improvement/schema.js';
import { planUxPrinciples } from '../src/principles/planner.js';
import { auditRenderedUx, renderUxAudit, UX_SIGNALS, UxAuditError } from '../src/ux/audit.js';
import { EXPLORE_AREAS, inspectFor, SYMPTOMS, symptomsFor, UX_SYMPTOMS } from '../src/ux/explore.js';

const repo = CatalogRepository.load();
const fixture = (name: string): CraftMeasurement => JSON.parse(readFileSync(new URL(`./fixtures/ux/${name}.json`, import.meta.url), 'utf8'));
const defects = [fixture('checkout-defects-390'), fixture('checkout-defects-1440')];
const clean = [fixture('checkout-clean-390'), fixture('checkout-clean-1440')];
const example = JSON.parse(readFileSync(new URL('../skills/web-stylebook-design/references/example-result.json', import.meta.url), 'utf8')) as Omit<ImprovementResultInput, 'expectedPlanHash'>;

const uxIds = new Set(repo.listPrinciples().map((principle) => principle.id));
const designIds = new Set(repo.listDesignPrinciples().map((principle) => principle.id));

describe('symptoms', () => {
  it('cite only principles the catalog has', () => {
    for (const symptom of UX_SYMPTOMS) {
      for (const id of SYMPTOMS[symptom].uxPrincipleIds) expect(uxIds.has(id), `${symptom} → ${id}`).toBe(true);
      for (const id of SYMPTOMS[symptom].designPrincipleIds) expect(designIds.has(id), `${symptom} → ${id}`).toBe(true);
    }
  });

  it('reach every UX law, so a law can always be found from what the page shows', () => {
    for (const id of uxIds) expect(symptomsFor(id).length, id).toBeGreaterThan(0);
  });
});

describe('inspectFor', () => {
  it('builds the inspection from catalog text and keeps participant research apart', () => {
    const principle = repo.getPrinciple('choice-overload')!;
    const inspect = inspectFor(principle, 'en');
    expect(inspect.ask).toBe(principle.designQuestion.en);
    expect(inspect.try.length + inspect.needsResearch.length).toBe(principle.verify.length);
    expect(inspect.try.every((step) => step.method !== 'participant')).toBe(true);
    expect(inspect.symptoms).toContain('many-choices');
    expect(inspectFor(principle, 'ko').ask).toBe(principle.designQuestion.ko);
  });
});

describe('get_ux_principle_plan with symptoms', () => {
  it('selects by symptom alone and ranks the laws that bear on it first', () => {
    const plan = planUxPrinciples({ symptoms: ['small-targets'], limit: 3 }, repo);
    expect(plan.principles[0]!.id).toBe('fitts-law');
    expect(plan.principles[0]!.inspect.symptoms).toContain('small-targets');
    expect(plan.query.symptoms).toEqual(['small-targets']);
  });

  it('breaks the surface-only tie with what was observed', () => {
    const bySurface = planUxPrinciples({ surface: 'checkout', limit: 6 }, repo);
    const withSymptom = planUxPrinciples({ surface: 'checkout', symptoms: ['unclear-errors'], limit: 6 }, repo);
    expect(new Set(bySurface.principles.map((principle) => principle.score)).size).toBe(1);
    expect(withSymptom.principles[0]!.score).toBeGreaterThan(withSymptom.principles.at(-1)!.score);
    expect(SYMPTOMS['unclear-errors'].uxPrincipleIds).toContain(withSymptom.principles[0]!.id);
  });
});

describe('audit_rendered_ux on the fixtures', () => {
  it('finds every planted defect, with its priority, laws and the action that confirms it', () => {
    const result = auditRenderedUx({ measurements: defects, surface: 'checkout', locale: 'en' });
    expect(result.signals.map((signal) => signal.id).sort()).toEqual([...UX_SIGNALS].sort());
    const priority = Object.fromEntries(result.signals.map((signal) => [signal.id, signal.priorityHint]));
    expect(priority).toEqual({
      'field-names': 'P0', 'target-size': 'P1', 'error-link': 'P1', 'error-wording': 'P1',
      'choice-count': 'P2', 'emphasis-count': 'P2', 'form-length': 'P2', 'input-types': 'P2', autocomplete: 'P2',
    });
    for (const signal of result.signals) {
      expect(signal.uxPrincipleIds.length, signal.id).toBeGreaterThan(0);
      expect(signal.confirm.length, signal.id).toBeGreaterThan(0);
      expect(signal.samples.length, signal.id).toBeLessThanOrEqual(4);
    }
    expect(result.claim).toBe('candidates-not-verdicts');
    expect(result.next?.tool).toBe('get_ux_principle_plan');
    expect(result.next?.args.symptoms).toContain('unnamed-controls');
  });

  it('reports small targets as P1 only at the narrow viewport', () => {
    const wide = auditRenderedUx({ measurements: [defects[1]!] });
    const narrow = auditRenderedUx({ measurements: [defects[0]!] });
    expect(wide.signals.find((signal) => signal.id === 'target-size')?.priorityHint).toBe('P2');
    expect(narrow.signals.find((signal) => signal.id === 'target-size')?.priorityHint).toBe('P1');
  });

  it('stays quiet on the clean checkout', () => {
    const result = auditRenderedUx({ measurements: clean, surface: 'checkout' });
    expect(result.signals).toEqual([]);
    expect(result.clean).toHaveLength(UX_SIGNALS.length);
    expect(result.next).toBeNull();
  });

  it('fits in 16 KiB in every locale and is deterministic', () => {
    for (const locale of ['en', 'ko', 'ja'] as const) {
      const result = auditRenderedUx({ measurements: defects, surface: 'checkout', locale });
      expect(Buffer.byteLength(JSON.stringify(result)), locale).toBeLessThan(16 * 1024);
      expect(renderUxAudit(result).length).toBeGreaterThan(0);
      expect(JSON.stringify(auditRenderedUx({ measurements: defects, surface: 'checkout', locale }))).toBe(JSON.stringify(result));
    }
  });

  it('refuses a measurement without ux, naming the probe to run', () => {
    const { ux: _ux, ...withoutUx } = defects[0]!;
    expect(() => auditRenderedUx({ measurements: [withoutUx as CraftMeasurement] })).toThrow(UxAuditError);
  });
});

describe('the explore stage of the improvement plan', () => {
  it('gives the areas, priorities, symptoms, and laws reached through the plan foundations', () => {
    const plan = planDesignImprovement(example.plan, repo);
    expect(plan.workflow.stages.map((stage) => stage.id)).toContain('explore');
    expect(plan.exploration.areas.map((area) => area.id)).toEqual([...EXPLORE_AREAS]);
    expect(plan.exploration.probe.judge).toBe('audit_rendered_ux');
    expect(plan.exploration.uxPrinciples.length).toBeGreaterThan(0);
    expect(plan.exploration.uxPrinciples.length).toBeLessThanOrEqual(6);
    for (const law of plan.exploration.uxPrinciples) expect(uxIds.has(law.id), law.id).toBe(true);
  });
});

describe('findings in validate_design_improvement_result', () => {
  const plan = planDesignImprovement(example.plan, repo);
  const validate = (submission: ImprovementResultInput['submission']) =>
    validateDesignImprovementResult({ plan: plan.query, expectedPlanHash: plan.workflow.planHash, submission }, repo);
  const codes = (submission: ImprovementResultInput['submission']) => validate(submission).issues.map((issue) => issue.code);
  const withFinding = (patch: Record<string, unknown>) => ({
    ...example.submission,
    findings: example.submission.findings!.map((finding, index) => (index === 0 ? { ...finding, ...patch } : finding)),
  }) as ImprovementResultInput['submission'];

  it('accepts the example and counts its findings', () => {
    const result = validate(example.submission);
    expect(result.completion.status).toBe('complete');
    expect(result.coverage.findings).toMatchObject({ recorded: 3, byOutcome: { fixed: 2, kept: 1 } });
  });

  it('needs a change and a passing re-check for a fixed finding', () => {
    expect(codes(withFinding({ changeIds: [] }))).toContain('FINDING_FIX_MISSING');
    expect(codes(withFinding({ recheckIds: [] }))).toContain('FINDING_RECHECK_MISSING');
  });

  it('keeps the run open while a P1 finding is deferred, and wants a reason', () => {
    const deferred = codes(withFinding({ outcome: 'deferred', changeIds: undefined, recheckIds: undefined }));
    expect(deferred).toContain('FINDING_BLOCKER_OPEN');
    expect(deferred).toContain('FINDING_REASON_MISSING');
    expect(validate(withFinding({ outcome: 'deferred', reason: 'Waiting for the API change.' })).completion.status).toBe('needs-work');
  });

  it('rejects unknown principle ids and an improvement resting only on visual finish', () => {
    expect(codes(withFinding({ uxPrincipleIds: ['not-a-law'] }))).toContain('FINDING_UNKNOWN_PRINCIPLE');
    const finishOnly = {
      ...example.submission,
      findings: example.submission.findings!.map((finding) => ({ ...finding, priority: 'P3' as const })),
    };
    expect(codes(finishOnly)).toContain('IMPROVEMENT_FROM_FINISH_ONLY');
  });

  it('asks why an area was not checked, and notes when nothing was recorded', () => {
    const silent = { ...example.submission, exploration: [{ area: 'keyboard' as const, status: 'not-checked' as const }] };
    expect(codes(silent)).toContain('EXPLORATION_REASON_MISSING');
    const { findings: _findings, exploration: _exploration, ...bare } = example.submission;
    const result = validate(bare as ImprovementResultInput['submission']);
    expect(result.completion.status).toBe('complete');
    expect(result.notes.length).toBeGreaterThan(0);
  });
});
