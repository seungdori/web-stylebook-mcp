import { stableHashOf } from '../catalog/stable-hash.js';
import { FOUNDATIONS } from '../foundations/catalog.js';
import { bundledCatalog, planDesignImprovement } from '../foundations/planner.js';
import { L, type FoundationPlanInput } from '../foundations/types.js';
import type { CatalogRepository } from '../catalog/repository.js';
import { text } from '../localization.js';
import { EXPLORE_AREAS, UX_PRIORITIES } from '../ux/explore.js';
import { AREA_STATUSES, FINDING_OUTCOMES, IMPROVEMENT_CHECKS, IMPROVEMENT_VALIDATION_VERSION, improvementSubmissionSchema, type ImprovementContext, type ImprovementSubmission } from './schema.js';
import { renderImprovementResult } from './render.js';
import { localizeImprovementAction } from './actions.js';

export interface ImprovementResultInput {
  plan: FoundationPlanInput;
  expectedPlanHash: string;
  submission: ImprovementSubmission;
}
export interface ImprovementIssue {
  code: string;
  kind: 'contract' | 'incomplete' | 'regression';
  targetId?: string;
  message: string;
  nextAction: string;
}
export class ImprovementResultError extends Error {
  constructor(message: string) { super(message); this.name = 'ImprovementResultError'; }
}

type Capture = ImprovementSubmission['captures'][number];
type CaptureAssessment =
  | { status: 'missing' }
  | { status: 'invalid'; capture: Capture }
  | { status: 'usable'; capture: Capture };

// A matched pair always includes a usable after capture. One state per target keeps
// pair eligibility and after-only eligibility from disagreeing.
type TargetCaptureState =
  | { status: 'unusable' }
  | { status: 'after-only'; after: Capture }
  | { status: 'matched-pair'; before: Capture; after: Capture };

type ImprovementCompletion =
  | { status: 'needs-work'; ready: false }
  | { status: 'no-change'; ready: true }
  | { status: 'complete'; ready: true };

function completionFor(hasIssues: boolean, noChange: boolean): ImprovementCompletion {
  if (hasIssues) return { status: 'needs-work', ready: false };
  if (noChange) return { status: 'no-change', ready: true };
  return { status: 'complete', ready: true };
}

const notesText = {
  notRecorded: L(
    'No findings or exploration coverage were recorded. They are optional in validation version 4 and required from version 5: record what exploration found, its laws, priority and outcome, and which areas you checked.',
    '발견 항목과 탐색 범위를 기록하지 않았습니다. 검증 버전 4에서는 선택이고 버전 5부터 필수입니다. 탐색에서 찾은 것, 관련 법칙, 우선순위, 결과, 살펴본 영역을 기록하세요.',
    '発見事項と探索範囲が記録されていません。検証バージョン4では任意、バージョン5から必須です。探索で見つけたもの、関連する法則、優先度、結果、確認した領域を記録してください。',
  ),
  missingAreas: L('Exploration areas not reported', '보고하지 않은 탐색 영역', '報告されていない探索領域'),
};

/** Offline consistency and completion checks. Never opens artifacts or executes host commands. */
export function evaluateDesignImprovement(input: ImprovementResultInput, repo: CatalogRepository = bundledCatalog()) {
  const parsed = improvementSubmissionSchema.safeParse(input.submission);
  if (!parsed.success) throw new ImprovementResultError(parsed.error.message);
  const submission = parsed.data;
  const plan = planDesignImprovement(input.plan, repo);
  const targets = plan.workflow.context?.targets ?? [];
  const targetIds = new Set(targets.map((target) => target.id));
  const issues: ImprovementIssue[] = [];
  const issue = (code: string, kind: ImprovementIssue['kind'], message: string, nextAction: string, targetId?: string) => {
    issues.push({ code, kind, ...(targetId ? { targetId } : {}), message, nextAction: localizeImprovementAction(code, nextAction, plan.query.locale) });
  };
  if (!plan.workflow.context) issue('CONTEXT_REQUIRED', 'incomplete', 'No execution context was recorded.', 'Record the user task and target conditions in get_design_improvement_plan.context.');
  if (plan.workflow.planHash !== input.expectedPlanHash) issue('PLAN_MISMATCH', 'contract', 'The submitted plan does not match expectedPlanHash.', 'Use workflow.planHash from the exact plan query; preserve the agreed target matrix.');

  const unique = (values: string[], label: string, targetId?: string) => {
    if (new Set(values).size !== values.length) issue('DUPLICATE_ID', 'contract', `Duplicate ${label}.`, `Give each ${label} a unique identity and remove duplicate references.`, targetId);
  };
  unique(submission.captures.map((capture) => capture.id), 'capture id');
  unique(submission.changes.map((change) => change.id), 'change id');
  unique(submission.checks.map((check) => check.id), 'check id');
  unique(submission.outcomes.map((outcome) => outcome.targetId), 'outcome target');
  const captures = new Map(submission.captures.map((capture) => [capture.id, capture]));
  const targetsById = new Map(targets.map((target) => [target.id, target]));
  const changes = new Map(submission.changes.map((change) => [change.id, change]));
  const outcomes = new Map(submission.outcomes.map((outcome) => [outcome.targetId, outcome]));
  const unknownTarget = (targetId: string, label: string) => {
    if (!targetIds.has(targetId)) issue('UNKNOWN_TARGET', 'contract', `${label} refers to unplanned target ${targetId}.`, 'Use the planned target ids; do not replace omitted targets with easier ones.');
  };
  for (const capture of submission.captures) unknownTarget(capture.targetId, `Capture ${capture.id}`);
  for (const outcome of submission.outcomes) unknownTarget(outcome.targetId, 'Outcome');
  const screenshotUses = new Map<string, Array<{ capture: ImprovementSubmission['captures'][number]; identity: string }>>();
  for (const capture of submission.captures) {
    const target = targetsById.get(capture.targetId);
    if (!target) continue;
    const identity = stableHashOf({ route: target.route, conditions: capture.conditions, sourceRef: capture.sourceRef });
    const uses = screenshotUses.get(capture.screenshotRef) ?? [];
    uses.push({ capture, identity });
    screenshotUses.set(capture.screenshotRef, uses);
  }
  const conflictingCaptures = new Set<string>();
  for (const uses of screenshotUses.values()) {
    if (new Set(uses.map((use) => use.identity)).size <= 1) continue;
    for (const { capture } of uses) conflictingCaptures.add(capture.id);
    for (const targetId of new Set(uses.map(({ capture }) => capture.targetId))) {
      issue('CAPTURE_ARTIFACT_CONFLICT', 'contract', 'One screenshot artifact is assigned to different routes, comparison conditions or source snapshots.', 'Capture separate immutable screenshots for different routes, conditions and source snapshots; share a whole-page screenshot only when those identities agree.', targetId);
    }
  }
  for (const change of submission.changes) {
    unique(change.targetIds, `targets for ${change.id}`);
    unique(change.foundationIds, `foundations for ${change.id}`);
    for (const targetId of change.targetIds) unknownTarget(targetId, `Change ${change.id}`);
    if (change.foundationIds.some((id) => !FOUNDATIONS.some((foundation) => foundation.id === id))) {
      issue('UNKNOWN_FOUNDATION', 'contract', `Change ${change.id} cites unknown design knowledge.`, 'Retrieve a real foundation and connect its conditional remedy to the observed obstacle.');
    }
    for (const targetId of change.targetIds) {
      if (change.status === 'proposed') issue('PROPOSAL_ONLY', 'incomplete', `Change ${change.id} is only proposed.`, `Implement ${change.id} in the actual source and capture fresh results, or report the concrete blocker.`, targetId);
      if (change.status === 'implemented' && (!change.files.length || !change.diffRef)) issue('IMPLEMENTATION_EVIDENCE_MISSING', 'incomplete', `Change ${change.id} lacks changed files or a diff.`, `Attach the actual changed files and diff for ${change.id}; a plan or mock image is not an implementation.`, targetId);
    }
  }

  const assessCapture = (capture: Capture | undefined, target: ImprovementContext['targets'][number], phase: Capture['phase']): CaptureAssessment => {
    if (!capture) {
      issue('CAPTURE_MISSING', 'incomplete', `Missing ${phase} capture.`, phase === 'before' ? 'Recover and capture an immutable baseline; never synthesize a before image from the edited UI.' : 'Render and capture the actual edited UI.', target.id);
      return { status: 'missing' };
    }
    if (capture.targetId !== target.id || capture.phase !== phase) {
      issue('CAPTURE_TARGET_MISMATCH', 'contract', `The ${phase} capture belongs to another target or phase.`, 'Reference the correct before/after pair for this target.', target.id);
      return { status: 'invalid', capture };
    }
    const conditionsMatch = stableHashOf(capture.conditions) === stableHashOf(target.conditions);
    if (!conditionsMatch) {
      issue('CONDITIONS_MISMATCH', 'incomplete', `The ${phase} capture differs from the recorded comparison conditions.`, 'Match viewport, theme, locale, state, input data/clock, semantic scroll anchor, zoom and device scale before comparing.', target.id);
    }
    if (!capture.fontsReady) {
      issue('FONTS_NOT_READY', 'incomplete', `The ${phase} capture was taken before fonts were ready.`, 'Wait for the intended fonts and recapture; do not compare a fallback font to the intended font.', target.id);
    }
    return { status: conditionsMatch && capture.fontsReady && !conflictingCaptures.has(capture.id) ? 'usable' : 'invalid', capture };
  };
  const targetCaptures = new Map<string, TargetCaptureState>();
  for (const target of targets) {
    const outcome = outcomes.get(target.id);
    if (!outcome) {
      issue('OUTCOME_MISSING', 'incomplete', `No outcome for ${target.id}.`, 'Compare and report this planned target, including an honest unverified outcome if blocked.', target.id);
      continue;
    }
    unique(outcome.changeIds, 'outcome change references', target.id);
    const referencedChanges = outcome.changeIds.map((id) => changes.get(id));
    if (referencedChanges.some((change) => !change || !change.targetIds.includes(target.id))) issue('CHANGE_TARGET_MISMATCH', 'contract', 'Outcome references missing changes or changes for a different target.', 'Link this outcome only to changes that affect this target.', target.id);
    const applicable = submission.changes.filter((change) => change.targetIds.includes(target.id));
    if (applicable.some((change) => !outcome.changeIds.includes(change.id))) issue('CHANGE_UNREPORTED', 'incomplete', 'A change affecting this target was omitted from its outcome.', 'Report every implemented, proposed or reverted change affecting this target.', target.id);
    const implemented = referencedChanges.filter((change) => change?.status === 'implemented' && change.diffRef && change.files.length);
    if (outcome.outcome === 'improved' && !implemented.length) issue('IMPROVEMENT_WITHOUT_IMPLEMENTATION', 'contract', 'An improvement is claimed without an implemented change.', 'Implement a justified change, or report unchanged/not-verified; do not count a review as improvement.', target.id);
    // Claims are optional; when given, a preference cannot carry an improvement, and a concern or hypothesis needs a test.
    if (outcome.outcome === 'improved' && implemented.length && implemented.every((change) => change!.claim === 'style-preference')) {
      issue('STYLE_PREFERENCE_NOT_IMPROVEMENT', 'contract', 'The improvement rests only on style-preference changes.', 'Report the target as unchanged with the change listed, or name the observed task obstacle the change addresses.', target.id);
    }
    if (outcome.outcome === 'improved' && implemented.some((change) => (change!.claim === 'grounded-concern' || change!.claim === 'improvement-hypothesis') && !change!.successCriterion)) {
      issue('SUCCESS_CRITERION_MISSING', 'incomplete', 'A concern or hypothesis behind the improvement has no success criterion.', 'State what has to change, under which conditions, for the change to count as an improvement, and check it.', target.id);
    }
    if (outcome.outcome === 'regressed') issue('REGRESSION', 'regression', outcome.summary, 'Repair or revert the regression, then recapture and rerun the affected checks.', target.id);
    if (outcome.outcome === 'not-verified') issue('OUTCOME_UNVERIFIED', 'incomplete', outcome.summary, 'Collect the missing evidence or keep this target explicitly incomplete.', target.id);

    const before = outcome.beforeCaptureId ? captures.get(outcome.beforeCaptureId) : undefined;
    const after = outcome.afterCaptureId ? captures.get(outcome.afterCaptureId) : undefined;
    const beforeAssessment = assessCapture(before, target, 'before');
    const afterAssessment = assessCapture(after, target, 'after');
    const reusedScreenshot = Boolean(before && after && before.screenshotRef === after.screenshotRef);
    const indistinguishableSource = Boolean(before && after && outcome.outcome === 'improved' && before.sourceRef === after.sourceRef);
    if (reusedScreenshot) {
      issue('REUSED_SCREENSHOT', 'contract', 'Before and after point to the same screenshot artifact.', 'Keep separate immutable before and fresh after artifacts, even when the UI is unchanged.', target.id);
    }
    if (indistinguishableSource) {
      issue('SOURCE_NOT_DISTINGUISHED', 'contract', 'The claimed improvement uses the same source identity on both captures.', 'Record the original and edited source/build snapshots, including uncommitted content hashes when needed.', target.id);
    }
    const captureState: TargetCaptureState = afterAssessment.status !== 'usable' || reusedScreenshot || indistinguishableSource
      ? { status: 'unusable' }
      : beforeAssessment.status === 'usable'
        ? { status: 'matched-pair', before: beforeAssessment.capture, after: afterAssessment.capture }
        : { status: 'after-only', after: afterAssessment.capture };
    targetCaptures.set(target.id, captureState);
  }

  const checks = submission.checks.map((check) => {
    unknownTarget(check.targetId, `Check ${check.id}`);
    unique(check.captureIds, `capture references for ${check.id}`, check.targetId);
    const outcome = outcomes.get(check.targetId);
    const invalidReferences = check.captureIds.some((id) => !captures.has(id) || captures.get(id)!.targetId !== check.targetId);
    if (invalidReferences) issue('CHECK_CAPTURE_MISMATCH', 'contract', `Check ${check.id} references unknown or unrelated captures.`, 'Bind verification to the actual after capture and both outcome captures for visual or preservation comparisons.', check.targetId);
    const asserted = check.verdict === 'pass' || check.verdict === 'not-applicable';
    const afterLinked = outcome?.afterCaptureId && check.captureIds.includes(outcome.afterCaptureId);
    const beforeLinked = outcome?.beforeCaptureId && check.captureIds.includes(outcome.beforeCaptureId);
    const needsPair = check.kind === 'visual' || check.kind === 'preservation';
    const captureState: TargetCaptureState = targetCaptures.get(check.targetId) ?? { status: 'unusable' };
    const usableCaptures = captureState.status === 'matched-pair' || (!needsPair && captureState.status === 'after-only');
    const observedSteps = !['behavior', 'accessibility'].includes(check.kind) || check.verdict === 'not-applicable' || Boolean(check.steps?.length);
    const evidenceMissing = asserted && (!check.evidenceRefs.length || !afterLinked || (needsPair && !beforeLinked) || !observedSteps || invalidReferences || !usableCaptures);
    const notSkippable = check.verdict === 'not-applicable' && !['behavior', 'build'].includes(check.kind);
    // Static inspection cannot show how a page looks or behaves, and a review cannot show what it does when operated.
    const methodCannotShow = check.verdict === 'pass' && check.method !== undefined && (
      (check.kind === 'visual' && check.method === 'static')
      || ((check.kind === 'behavior' || check.kind === 'accessibility') && (check.method === 'static' || check.method === 'agent-review')));
    if (methodCannotShow) {
      issue('CHECK_METHOD_INSUFFICIENT', 'incomplete', `Check ${check.id} is a ${check.kind} pass observed by ${check.method}.`, `Observe the ${check.kind} result in a browser (or with participants) and record it; ${check.method} evidence does not show it.`, check.targetId);
    }
    if (evidenceMissing) {
      issue('CHECK_EVIDENCE_MISSING', 'incomplete', `Check ${check.id} lacks durable evidence, valid compared capture(s), or observed interaction steps.`, `Run and record the ${check.kind} check against valid outcome captures; visual and preservation checks require both before and after. Keep unsupported claims not-verified.`, check.targetId);
    }
    if (notSkippable) {
      issue('CHECK_NOT_SKIPPABLE', 'contract', `${check.kind} cannot be skipped for a UI improvement.`, 'Inspect visual quality, content preservation and affected accessibility; a static UI still needs those checks.', check.targetId);
    }
    if (check.verdict === 'fail') issue('CHECK_FAILED', 'regression', `${check.id}: ${check.summary}`, 'Fix or revert the failing change and collect a fresh passing check.', check.targetId);
    if (check.verdict === 'not-verified') issue('CHECK_UNVERIFIED', 'incomplete', `${check.id}: ${check.summary}`, `Complete the ${check.kind} verification or report its concrete blocker.`, check.targetId);
    return { ...check, verdict: evidenceMissing || notSkippable || methodCannotShow ? 'not-verified' as const : check.verdict };
  });
  for (const target of targets) for (const kind of IMPROVEMENT_CHECKS) {
    if (!checks.some((check) => check.targetId === target.id && check.kind === kind)) issue('CHECK_MISSING', 'incomplete', `Missing ${kind} verification.`, `Observe and record the ${kind} result for this target.`, target.id);
  }

  // Findings and exploration coverage: optional in v4; when given, each finding has to end somewhere honest.
  const findings = submission.findings ?? [];
  unique(findings.map((finding) => finding.id), 'finding id');
  const checkById = new Map(checks.map((check) => [check.id, check]));
  for (const finding of findings) {
    unknownTarget(finding.targetId, `Finding ${finding.id}`);
    const unknown = [...finding.uxPrincipleIds.filter((id) => !repo.getPrinciple(id)), ...(finding.designPrincipleIds ?? []).filter((id) => !repo.getDesignPrinciple(id))];
    if (unknown.length) issue('FINDING_UNKNOWN_PRINCIPLE', 'contract', `Finding ${finding.id} cites unknown principles: ${unknown.join(', ')}.`, 'Use principle ids that get_ux_principle_plan or get_design_principle_plan returned.', finding.targetId);
    if (finding.outcome === 'fixed') {
      const fixes = (finding.changeIds ?? []).map((id) => changes.get(id))
        .filter((change) => change?.status === 'implemented' && change.targetIds.includes(finding.targetId) && change.files.length && change.diffRef);
      if (!fixes.length) issue('FINDING_FIX_MISSING', 'contract', `Finding ${finding.id} is marked fixed without an implemented change for its target.`, 'Link the implemented change that fixes it, or mark the finding deferred or kept with a reason.', finding.targetId);
      // A build that passes shows nothing about the page, so it never repeats the observation.
      const rechecks = (finding.recheckIds ?? []).map((id) => checkById.get(id)).filter((check) => check?.targetId === finding.targetId && check.kind !== 'build' && check.verdict === 'pass');
      if (!rechecks.length) issue('FINDING_RECHECK_MISSING', 'incomplete', `Finding ${finding.id} has no passing re-check on the after capture.`, 'Repeat the observation that found it on the edited page, record it as a check, and list that check in recheckIds.', finding.targetId);
    }
    if ((finding.outcome === 'kept' || finding.outcome === 'deferred') && !finding.reason) {
      issue('FINDING_REASON_MISSING', 'incomplete', `Finding ${finding.id} is ${finding.outcome} without a reason.`, 'Say why it is not a problem here (kept) or why it waits (deferred).', finding.targetId);
    }
    if ((finding.priority === 'P0' || finding.priority === 'P1') && (finding.outcome === 'deferred' || finding.outcome === 'not-verified')) {
      issue('FINDING_BLOCKER_OPEN', 'incomplete', `${finding.priority} finding ${finding.id} is ${finding.outcome}: ${finding.observed}`, 'Fix P0 and P1 findings in this round. If something outside the page stops you, put that blocker in the reason and report the run as needs-work: an open P0 or P1 finding cannot complete.', finding.targetId);
    } else if (finding.outcome === 'not-verified') {
      issue('FINDING_UNVERIFIED', 'incomplete', `Finding ${finding.id} was not confirmed.`, 'Confirm the finding on the page or drop it; an unconfirmed signal is not a finding.', finding.targetId);
    }
  }
  // Visual finish (P3) is worth doing, but it does not carry a claimed UX improvement on its own.
  for (const outcome of submission.outcomes) {
    const fixed = findings.filter((finding) => finding.targetId === outcome.targetId && finding.outcome === 'fixed');
    if (outcome.outcome === 'improved' && fixed.length && fixed.every((finding) => finding.priority === 'P3')) {
      issue('IMPROVEMENT_FROM_FINISH_ONLY', 'contract', 'The improvement rests only on visual-finish (P3) findings.', 'Report the target as unchanged with the finish work listed, or record the task obstacle the change removes.', outcome.targetId);
    }
  }
  const exploration = submission.exploration;
  if (exploration) {
    unique(exploration.map((entry) => entry.area), 'exploration area');
    for (const entry of exploration) {
      if (entry.status === 'not-checked' && !entry.note) issue('EXPLORATION_REASON_MISSING', 'incomplete', `Area ${entry.area} was not checked and gives no reason.`, 'Check the area, or say why it could not be checked.');
    }
  }
  const locale = plan.query.locale;
  const missingAreas = exploration ? EXPLORE_AREAS.filter((area) => !exploration.some((entry) => entry.area === area)) : [];
  const notes = [
    ...(!findings.length && !exploration ? [text(notesText.notRecorded, locale)] : []),
    ...(missingAreas.length ? [`${text(notesText.missingAreas, locale)}: ${missingAreas.join(', ')}`] : []),
  ];

  const normalizedOutcomes = submission.outcomes.map((outcome) => ({
    ...outcome,
    outcome: outcome.outcome === 'regressed' ? 'regressed' as const : issues.some((item) => !item.targetId || item.targetId === outcome.targetId) ? 'not-verified' as const : outcome.outcome,
  }));
  const implementedChanges = submission.changes.filter((change) => change.status === 'implemented');
  const hasImprovement = normalizedOutcomes.some((outcome) => outcome.outcome === 'improved');
  const noChange = !implementedChanges.length && !submission.changes.some((change) => change.status === 'proposed') && normalizedOutcomes.length === targets.length && normalizedOutcomes.every((outcome) => outcome.outcome === 'unchanged');
  if (!issues.length && !hasImprovement && !noChange) issue('NO_VERIFIED_IMPROVEMENT', 'incomplete', 'Changes were made but no improvement was verified.', 'Reassess the remedy and its evidence; repair or revert unnecessary changes rather than inventing an improvement.');
  const completion = completionFor(issues.length > 0, noChange);
  const matchedPairs = [...targetCaptures.values()].filter((state) => state.status === 'matched-pair').length;
  return {
    schema: 'webstylebook.improvement-result.v1' as const,
    identity: { validationVersion: IMPROVEMENT_VALIDATION_VERSION, planHash: plan.workflow.planHash, resultHash: stableHashOf({ validationVersion: IMPROVEMENT_VALIDATION_VERSION, planHash: plan.workflow.planHash, expectedPlanHash: input.expectedPlanHash, submission }) },
    valid: !issues.some((item) => item.kind === 'contract'),
    completion,
    coverage: {
      plannedTargets: targets.length, reportedTargets: outcomes.size, matchedPairs, implementedChanges: implementedChanges.length, requiredChecksPerTarget: [...IMPROVEMENT_CHECKS],
      exploration: exploration ? { ...Object.fromEntries(AREA_STATUSES.map((status) => [status, exploration.filter((entry) => entry.status === status).map((entry) => entry.area)])), missing: missingAreas } : null,
      findings: {
        recorded: findings.length,
        byPriority: Object.fromEntries(UX_PRIORITIES.map((priority) => [priority, findings.filter((finding) => finding.priority === priority).length])),
        byOutcome: Object.fromEntries(FINDING_OUTCOMES.map((outcome) => [outcome, findings.filter((finding) => finding.outcome === outcome).length])),
      },
    },
    checks,
    outcomes: normalizedOutcomes,
    issues,
    nextActions: [...new Set(issues.map((item) => `${item.targetId ? `[${item.targetId}] ` : ''}${item.nextAction}`))],
    notes,
  };
}

export function validateDesignImprovementResult(input: ImprovementResultInput, repo: CatalogRepository = bundledCatalog()) {
  const result = evaluateDesignImprovement(input, repo);
  return { ...result, reportMarkdown: renderImprovementResult(input, result) };
}

export type ImprovementResult = ReturnType<typeof evaluateDesignImprovement>;
