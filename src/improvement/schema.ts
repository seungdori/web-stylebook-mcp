import { z } from 'zod';
import { AUDIT_EVIDENCE_METHODS } from '../audit/principle-verify.js';
import { UX_SURFACES } from '../types.js';
import { EXPLORE_AREAS, UX_PRIORITIES, UX_SYMPTOMS } from '../ux/explore.js';
import { UX_SIGNALS } from '../ux/audit.js';

const id = z.string().trim().min(1).max(160);
const explanation = z.string().trim().min(1).max(2000);
// References are supplied by the host. This validates their shape, never their existence.
export const artifactReference = z.string().trim().min(1).max(2048).refine(
  (value) => !/[\x00-\x1f\x7f]/.test(value) && (/^(?:https?:\/\/|artifact:\/\/|\/|\.\.?\/)/.test(value) || /^[A-Za-z]:[\\/]/.test(value)),
  'use a file path or an http(s)/artifact URL, not executable content',
);

export const captureConditionsSchema = z.object({
  viewport: z.object({ width: z.number().int().min(1).max(10000), height: z.number().int().min(1).max(10000) }).strict(),
  theme: z.string().trim().min(1).max(100),
  locale: z.string().trim().min(1).max(100),
  state: z.string().trim().min(1).max(300),
  dataKey: z.string().trim().min(1).max(300).describe('Same input dataset/fixture and clock, not a claim about current production data'),
  scrollAnchor: z.string().trim().min(1).max(300).describe('Semantic location, e.g. first project or final response; pixel offsets may differ after layout changes'),
  zoom: z.number().min(0.1).max(10),
  deviceScaleFactor: z.number().min(0.5).max(8),
}).strict();

export const improvementContextSchema = z.object({
  userTask: explanation,
  constraints: z.array(explanation).max(20).optional(),
  targets: z.array(z.object({
    id, surface: z.enum(UX_SURFACES), route: z.string().trim().min(1).max(500),
    conditions: captureConditionsSchema,
  }).strict()).min(1).max(12),
}).strict();

export const IMPROVEMENT_CHECKS = ['visual', 'behavior', 'preservation', 'accessibility'] as const;
/**
 * What a change claims: a defect someone observed, a concern grounded in the observation, a hypothesis that it
 * improves the task, or a style preference. Only the first three can stand behind an "improved" outcome.
 */
export const IMPROVEMENT_CLAIMS = ['observed-defect', 'grounded-concern', 'improvement-hypothesis', 'style-preference'] as const;
// Bind plans and results to the completion rules, independently of the wire schema.
// v3 (#20): evidence methods on checks, claim kinds and success criteria on changes.
// v4: an explore stage, and optional exploration coverage and findings (required from v5).
export const IMPROVEMENT_VALIDATION_VERSION = 4;
export const FINDING_OUTCOMES = ['fixed', 'kept', 'deferred', 'not-verified'] as const;
export const AREA_STATUSES = ['checked', 'not-applicable', 'not-checked'] as const;
export const improvementSubmissionSchema = z.object({
  captures: z.array(z.object({
    id, targetId: id, phase: z.enum(['before', 'after']),
    screenshotRef: artifactReference,
    structureRef: artifactReference.optional().describe('Rendered HTML or native semantic/UI hierarchy inventory'),
    stylesRef: artifactReference.optional(),
    sourceRef: explanation.describe('Source/build identity; distinguish the immutable baseline from the edited source'),
    conditions: captureConditionsSchema,
    fontsReady: z.boolean(),
  }).strict()).max(48),
  changes: z.array(z.object({
    id, targetIds: z.array(id).min(1).max(12),
    foundationIds: z.array(id).min(1).max(12),
    observation: explanation, action: explanation, reason: explanation,
    status: z.enum(['implemented', 'proposed', 'reverted']),
    claim: z.enum(IMPROVEMENT_CLAIMS).optional().describe('observed-defect, grounded-concern, improvement-hypothesis, or style-preference; a style preference alone is not an improvement'),
    successCriterion: explanation.optional().describe('What has to change, under which conditions, for this to count as an improvement; measured values go in the check'),
    files: z.array(artifactReference).max(40),
    diffRef: artifactReference.optional(),
  }).strict()).max(40),
  checks: z.array(z.object({
    id, targetId: id, kind: z.enum([...IMPROVEMENT_CHECKS, 'build']),
    verdict: z.enum(['pass', 'fail', 'not-verified', 'not-applicable']),
    method: z.enum(AUDIT_EVIDENCE_METHODS).optional().describe('Who observed it and how: static, browser, agent-review, participant, or analytics. Behavior and accessibility need a browser run or people; visual needs captures, not static inspection'),
    summary: explanation,
    captureIds: z.array(id).max(48).describe('Visual and preservation checks reference both outcome captures; other checks reference the after capture. Captures must satisfy the recorded conditions.'),
    evidenceRefs: z.array(artifactReference).max(20),
    steps: z.array(explanation).max(20).optional().describe('Observed interaction/accessibility procedure, not a proposed test'),
  }).strict()).max(120),
  outcomes: z.array(z.object({
    targetId: id, outcome: z.enum(['improved', 'unchanged', 'regressed', 'not-verified']),
    beforeCaptureId: id.optional(), afterCaptureId: id.optional(),
    changeIds: z.array(id).max(40),
    summary: explanation, tradeoffs: z.array(explanation).max(12),
  }).strict()).max(12),
  limitations: z.array(explanation).max(20),
  exploration: z.array(z.object({
    area: z.enum(EXPLORE_AREAS), status: z.enum(AREA_STATUSES),
    note: explanation.optional().describe('What you did there, or why it was not checked'),
  }).strict()).max(EXPLORE_AREAS.length).optional().describe('One entry per exploration area: checked, not-applicable, or not-checked with a reason'),
  findings: z.array(z.object({
    id, targetId: id, area: z.enum(EXPLORE_AREAS), symptom: z.enum(UX_SYMPTOMS),
    priority: z.enum(UX_PRIORITIES).describe('P0 blocks the task, loses data or bars access; P1 repeated errors, missed key function or needless steps; P2 hierarchy, grouping, readability or consistency; P3 visual finish only'),
    uxPrincipleIds: z.array(id).max(6), designPrincipleIds: z.array(id).max(6).optional(),
    signalId: z.enum(UX_SIGNALS).optional().describe('The audit_rendered_ux signal this confirms; omit for a walkthrough finding'),
    observed: explanation.describe('What you saw or did on the page, in the page\'s terms'),
    evidenceRefs: z.array(artifactReference).max(10),
    outcome: z.enum(FINDING_OUTCOMES).describe('fixed: an implemented change and a passing re-check; kept: not a problem here (say why); deferred: left for later (say why); not-verified'),
    changeIds: z.array(id).max(12).optional(), recheckIds: z.array(id).max(12).optional().describe('Checks that re-ran the same observation on the after capture'),
    reason: explanation.optional(),
  }).strict()).max(60).optional().describe('What exploration found, each tied to a symptom, its laws, a priority and what became of it'),
}).strict();

export type ImprovementContext = z.infer<typeof improvementContextSchema>;
export type ImprovementSubmission = z.infer<typeof improvementSubmissionSchema>;
export type ImprovementCheck = ImprovementSubmission['checks'][number];
