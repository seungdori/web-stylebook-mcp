import { PAGE_ROLES } from '../recommendation/page-roles.js';
import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { CatalogRepository } from '../catalog/repository.js';
import { withoutSpecimenNotes } from '../catalog/visual.js';
import { withMood } from '../tokens/moods.js';
import { valuesOnly, withoutCompanion } from '../tokens/visual.js';
import {
  DESIGN_CONCERNS,
  PRINCIPLE_MATCH_MODES,
  REFERENCE_CATEGORIES,
  PRODUCT_TYPES, TONES, DENSITY_LEVELS, USAGE_FREQUENCIES, TRUST_LEVELS, STATE_CATEGORIES,
  AUDIT_EVIDENCE_TYPES, UX_OUTCOMES, UX_SURFACES, UX_PHASES,
} from '../types.js';
import type { Lang } from '../types.js';
import { recommendDesignDirection } from '../recommendation/index.js';
import type { ProductContext, RecommendationResult } from '../recommendation/types.js';
import { compareDirections, CompareError, type CompareResult } from '../recommendation/compare.js';
import { planUiStates, StatePlanError, type UiStatePlan } from '../state-atlas/planner.js';
import {
  planUxPrinciples, PrinciplePlanError, type UxPrinciplePlan, type UxPrinciplePlanInput,
} from '../principles/planner.js';
import {
  DesignPrinciplePlanError,
  planDesignPrinciples,
  type DesignPrinciplePlan,
  type DesignPrinciplePlanInput,
} from '../design-principles/planner.js';
import { AUDIT_EVIDENCE_METHODS } from '../audit/principle-verify.js';
import {
  AUDIT_GROUP_IDS,
  AUDIT_VERDICTS,
  AuditPlanError,
  planDesignAudit,
  type DesignAuditPlan,
  type DesignAuditPlanInput,
} from '../audit/planner.js';
import {
  AUDIT_EVIDENCE_OUTCOMES,
  AUDIT_EVIDENCE_PHASES,
  AUDIT_TARGET_THEMES,
  validateDesignAuditResult,
  type ValidateDesignAuditResultInput,
  type ValidatedDesignAuditResult,
} from '../audit/evaluator.js';
import { viewportWidthLabel } from '../audit/check-scope.js';
import {
  composeDesignTokens, TokenError, tokenFileText, type ComposeDesignTokensResult, type DesignMdTokensResult,
} from '../tokens/compile.js';
import { HEX_COLOR_INPUT } from '../tokens/contrast.js';
import { DESIGN_MD_PLACEMENTS } from '../tokens/design-md.js';
import {
  auditPageStructure, PAGE_LIMITS, STRUCTURE_OPT_IN_GROUPS, StructureAuditError, type StructureAuditResult,
} from '../structure/audit.js';
import {
  auditRenderedChecks, RENDERED_CHECK_IDS, RENDERED_CHECKS_BUDGET_BYTES, RENDERED_LIMITS, RenderedChecksError, renderRenderedChecks, SCREENSHOT_SUBJECTS,
  type AuditRenderedChecksInput,
} from '../rendered/checks.js';
import { buildStyleSpecimen, renderStyleSpecimen, SPECIMEN_MAX_CAPTURES } from '../tokens/specimen.js';
import type { StyleLookSummary } from '../structure/guidance.js';
import { MUST_HAVE_CONDITION_IDS, MUST_HAVE_CONDITION_REASON } from '../structure/must-haves.js';
import {
  comparePageRevisions, REVISION_CHANGES, REVISION_KINDS, REVISION_LIMITS, RevisionCompareError, type ComparePageRevisionsResult,
} from '../structure/revisions.js';
import { zVisualOverrides, zVisualRepair } from '../visual-canonical/schema.js';
import { serializeVisualJson } from '../visual-canonical/export.js';
import {
  getDesignReferenceDetail,
  searchDesignReferences,
  type DesignReferenceDetail,
  type SearchDesignReferencesResult,
} from '../references/search.js';
import { ok, errorResult, type ToolResult } from './result.js';
import { StartUiDesignError, renderStartUiDesign, startUiDesign, type StartUiDesignInput } from '../start/start-ui-design.js';
import { COPY_LIMITS, auditCopy, renderCopyAudit, type AuditCopyInput } from '../copy/audit.js';
import { renderStructureAudit } from '../structure/render.js';
import { COPY_PATTERNS } from '../copy/lexicon.js';
import { ToolError, nearestIds } from './errors.js';
import { FOUNDATIONS } from '../foundations/catalog.js';
import { FOUNDATION_CATEGORIES } from '../foundations/types.js';
import { FoundationPlanError, planDesignImprovement, renderImprovementPlan } from '../foundations/planner.js';
import { improvementContextSchema, improvementSubmissionSchema } from '../improvement/schema.js';
import { ImprovementResultError, validateDesignImprovementResult } from '../improvement/evaluator.js';
import { CRAFT_LIMITS, CraftAuditError, auditRenderedCraft, renderCraftAudit, type AuditRenderedCraftInput } from '../craft/evaluate.js';
import { zCraftMeasurement } from '../craft/schema.js';
import { UX_SYMPTOMS } from '../ux/explore.js';
import { UX_LIMITS, UxAuditError, auditRenderedUx, renderUxAudit, type AuditRenderedUxInput } from '../ux/audit.js';
import { CRAFT_PROBE_PLAYWRIGHT_URI, CRAFT_PROBE_URI } from '../craft/probe.js';
import { CRAFT_GUIDE_URI } from '../craft/guide.js';

const READ_ONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } as const;
const LOCALE = z.enum(['en', 'ko', 'ja']);

const improvementPlanInputShape = {
  foundationIds: z.array(z.string().min(1).max(100)).max(12).optional(),
  concerns: z.array(z.enum(DESIGN_CONCERNS)).max(10).optional(),
  surface: z.enum(UX_SURFACES).optional(),
  category: z.enum(FOUNDATION_CATEGORIES).optional(),
  limit: z.number().int().min(1).max(12).optional(),
  locale: LOCALE.optional(),
  context: improvementContextSchema.optional().describe('Observed task and target matrix for implementation and matched before/after verification; required before completion validation'),
};

const productContextShape = {
  productDescription: z.string().min(1).max(2000),
  productType: z.enum(PRODUCT_TYPES).optional(),
  pageRole: z.enum(PAGE_ROLES).describe('what the page or screen does, separate from the product: a marketing landing page for an operational product is marketing-landing. Sets density and usage when you give neither, and adds the product type whose job the page does. Inferred from the description when omitted').optional(),
  audience: z.array(z.string().max(200)).max(20).optional(),
  primaryTasks: z.array(z.string().max(200)).max(20).optional(),
  tone: z.array(z.enum(TONES)).max(8).optional(),
  density: z.enum(DENSITY_LEVELS).optional(),
  usageFrequency: z.enum(USAGE_FREQUENCIES).optional(),
  trustSensitivity: z.enum(TRUST_LEVELS).optional(),
  constraints: z.array(z.string().max(300)).max(20).optional().describe('Requirements in English, Korean or Japanese, one per item. Color mode, reduced motion, high contrast, keyboard-first and no-decoration change the ranking; the rest come back in missingInformation for you to apply while building.'),
  avoid: z.array(z.string().max(300)).max(20).optional(),
};

const auditScalar = z.union([
  z.string().max(2000), z.number().finite(), z.boolean(), z.null(),
]);
const auditValue = z.union([
  auditScalar,
  z.array(auditScalar).max(50),
  z.record(z.string().min(1).max(100), auditScalar)
    .refine((value) => Object.keys(value).length <= 50, 'at most 50 keys'),
]);

const mustHaveConditionsSchema = z.array(z.object({
  id: z.enum(MUST_HAVE_CONDITION_IDS),
  reason: z.string().trim().min(MUST_HAVE_CONDITION_REASON.min).max(MUST_HAVE_CONDITION_REASON.max),
}).strict()).min(1).max(MUST_HAVE_CONDITION_IDS.length).describe(
  'named conditions that make some of productType\'s must-haves optional (single-variant: commerce variant choice; no-code-interface: developer-tool code sample; docs-article: documentation quickstart; not-time-series: data-analytics time range and changes), each with the observed fact as reason; pass the same list to get_design_audit_plan and audit_page_structure',
);

const auditPlanInputShape = {
  styleId: z.string().min(1).max(100).optional(),
  productType: z.enum(PRODUCT_TYPES).describe('with the "structure" group, adds one check per must-have of this product type').optional(),
  mustHaveConditions: mustHaveConditionsSchema.optional(),
  surfaces: z.array(z.enum(UX_SURFACES)).min(1).max(12).optional(),
  designPrincipleIds: z.array(z.string().min(1).max(100)).max(12).optional(),
  uxPrincipleIds: z.array(z.string().min(1).max(100)).max(12).optional(),
  stateSurfaceIds: z.array(z.string().min(1).max(100)).max(5).optional(),
  domainSignals: z.array(z.string().max(200)).max(20).optional(),
  includeGroups: z.array(z.enum(AUDIT_GROUP_IDS)).min(1).max(AUDIT_GROUP_IDS.length).optional(),
  includeDocumentation: z.boolean().optional(),
  revisionPreservation: z.boolean()
    .describe('true returns a plan of only the redesign-kept checks that compare_page_revisions answers; includeGroups may then hold only "structure" and "behavior"')
    .optional(),
  locale: LOCALE.optional(),
};

const auditTargetShape = {
  id: z.string().trim().min(1).max(160),
  surface: z.enum(UX_SURFACES),
  route: z.string().trim().min(1).max(500).optional(),
  screen: z.string().trim().min(1).max(300).optional(),
  stateId: z.string().trim().min(1).max(160).optional(),
  viewport: z.object({
    width: z.number().int().min(1).max(10000),
    height: z.number().int().min(1).max(10000),
    label: z.string().trim().min(1).max(100).optional(),
  }).optional(),
  theme: z.enum(AUDIT_TARGET_THEMES).optional(),
  locale: LOCALE.optional(),
  userRole: z.string().trim().min(1).max(200).optional(),
  buildId: z.string().trim().min(1).max(300).optional(),
};

const auditEvidenceLocationShape = {
  route: z.string().trim().min(1).max(500).optional(),
  selector: z.string().trim().min(1).max(1000).optional(),
  file: z.string().trim().min(1).max(2000).optional(),
  line: z.number().int().min(1).optional(),
  region: z.object({
    x: z.number().finite(),
    y: z.number().finite(),
    width: z.number().finite(),
    height: z.number().finite(),
    unit: z.enum(['px', 'normalized']),
  }).optional(),
};

const auditEvidenceShape = {
  id: z.string().trim().min(1).max(160),
  targetId: z.string().trim().min(1).max(160),
  type: z.enum(AUDIT_EVIDENCE_TYPES),
  phase: z.enum(AUDIT_EVIDENCE_PHASES).optional(),
  summary: z.string().trim().min(1).max(2000),
  outcome: z.enum(AUDIT_EVIDENCE_OUTCOMES).optional(),
  method: z.enum(AUDIT_EVIDENCE_METHODS).describe('who observed it and how: static inspection, browser run, agent-review, participant observation, or analytics; principle verify checks accept only the methods they name').optional(),
  actual: auditValue.optional(),
  expected: auditValue.optional(),
  artifactRef: z.string().trim().min(1).max(2048).optional(),
  contentHash: z.string().regex(/^sha256:[0-9a-f]{64}$/).optional(),
  capturedAt: z.string().trim().min(1).max(100).optional(),
  location: z.object(auditEvidenceLocationShape).optional(),
  producer: z.object({
    name: z.string().trim().min(1).max(200),
    version: z.string().trim().min(1).max(100).optional(),
    configHash: z.string().regex(/^sha256:[0-9a-f]{64}$/).optional(),
  }).optional(),
  supersedes: z.object({
    evidenceId: z.string().trim().min(1).max(160),
    reason: z.string().trim().min(1).max(1000),
  }).describe('replaces an earlier evidence item of the same target and type (a re-run after a fix, or a corrected false positive); the earlier item stays in the bundle but its outcome no longer counts. The reason needs at least 12 characters')
    .optional(),
};

const auditScopeExclusionShape = {
  surface: z.enum(UX_SURFACES).optional(),
  stateId: z.string().trim().min(1).max(160).optional(),
  checkId: z.string().trim().min(1).max(160).optional(),
  reason: z.string().trim().min(1).max(1000),
};

const submittedAuditResultShape = {
  checkId: z.string().trim().min(1).max(160),
  targetId: z.string().trim().min(1).max(160),
  verdict: z.enum(AUDIT_VERDICTS),
  evidenceRefs: z.array(z.string().trim().min(1).max(160)).max(30).optional(),
  rationale: z.string().trim().min(1).max(3000),
  remediation: z.string().trim().min(1).max(3000).optional(),
  actual: auditValue.optional(),
  normalizedActual: auditValue.optional(),
  expected: auditValue.optional(),
};

// NOTE (audit L4): a tool `outputSchema` was evaluated and deliberately NOT added.
// MCP clients validate structuredContent strictly (additionalProperties:false) for
// EVERY result, including error results — which here carry a structured `{error:{…}}`
// envelope for agent introspection. A success-shaped outputSchema therefore rejects
// error results outright. Keeping the structured-error envelope is the better DX, so
// the result shape is documented in the README/types instead of an outputSchema.

function toToolError(e: unknown, repo: CatalogRepository): ToolError {
  if (e instanceof FoundationPlanError) return new ToolError(e.unknownId ? 'FOUNDATION_NOT_FOUND' : 'INVALID_INPUT', e.message,
    e.unknownId ? nearestIds(e.unknownId, FOUNDATIONS.map((entry) => entry.id)) : undefined);
  if (e instanceof ImprovementResultError) return new ToolError('INVALID_INPUT', e.message);
  if (e instanceof CraftAuditError) return new ToolError('INVALID_INPUT', e.message);
  if (e instanceof UxAuditError) return new ToolError('INVALID_INPUT', e.message);
  if (e instanceof RenderedChecksError) return new ToolError('INVALID_INPUT', e.message);
  if (e instanceof ToolError) return e;
  if (e instanceof StatePlanError) {
    return new ToolError('STATE_SURFACE_NOT_FOUND', e.message, repo.listSurfaces().map((s) => s.id));
  }
  if (e instanceof DesignPrinciplePlanError) {
    if (e.kind === 'DESIGN_PRINCIPLE_NOT_FOUND' && e.unknownId) {
      return new ToolError(
        'DESIGN_PRINCIPLE_NOT_FOUND',
        e.message,
        nearestIds(
          e.unknownId,
          repo.data.designPrinciples.map((principle) => principle.id),
        ),
      );
    }
    return new ToolError('INVALID_INPUT', e.message);
  }
  if (e instanceof PrinciplePlanError) {
    if (e.kind === 'UX_PRINCIPLE_NOT_FOUND' && e.unknownId) {
      return new ToolError(
        'UX_PRINCIPLE_NOT_FOUND',
        e.message,
        nearestIds(e.unknownId, repo.data.uxPrinciples.map((principle) => principle.id)),
      );
    }
    return new ToolError('INVALID_INPUT', e.message);
  }
  if (e instanceof AuditPlanError) {
    if (e.kind === 'STYLE_NOT_FOUND' && e.unknownId) {
      return new ToolError('STYLE_NOT_FOUND', e.message, nearestIds(e.unknownId, repo.allStyles().map((s) => s.id)));
    }
    if (e.kind === 'DESIGN_PRINCIPLE_NOT_FOUND' && e.unknownId) {
      return new ToolError(
        'DESIGN_PRINCIPLE_NOT_FOUND', e.message,
        nearestIds(e.unknownId, repo.data.designPrinciples.map((principle) => principle.id)),
      );
    }
    if (e.kind === 'UX_PRINCIPLE_NOT_FOUND' && e.unknownId) {
      return new ToolError(
        'UX_PRINCIPLE_NOT_FOUND', e.message,
        nearestIds(e.unknownId, repo.data.uxPrinciples.map((principle) => principle.id)),
      );
    }
    if (e.kind === 'STATE_SURFACE_NOT_FOUND' && e.unknownId) {
      return new ToolError('STATE_SURFACE_NOT_FOUND', e.message, repo.listSurfaces().map((surface) => surface.id));
    }
    return new ToolError('INVALID_INPUT', e.message);
  }
  if (e instanceof TokenError) {
    const m = /unknown (?:secondary )?style '([^']+)'/.exec(e.message);
    if (m && m[1]) return new ToolError('STYLE_NOT_FOUND', e.message, nearestIds(m[1], repo.allStyles().map((s) => s.id)));
    // a color/format problem is INVALID_INPUT, not a missing style
    return new ToolError('INVALID_INPUT', e.message);
  }
  if (e instanceof StructureAuditError) {
    if (e.kind === 'STYLE_NOT_FOUND' && e.unknownId) {
      return new ToolError('STYLE_NOT_FOUND', e.message, nearestIds(e.unknownId, repo.allStyles().map((s) => s.id)));
    }
    return new ToolError('INVALID_INPUT', e.message);
  }
  if (e instanceof RevisionCompareError) return new ToolError('INVALID_INPUT', e.message);
  if (e instanceof StartUiDesignError) {
    if (e.kind === 'STYLE_NOT_FOUND') {
      const id = /unknown style '([^']+)'/.exec(e.message)?.[1] ?? '';
      return new ToolError('STYLE_NOT_FOUND', e.message, nearestIds(id, repo.allStyles().map((s) => s.id)));
    }
    return new ToolError('NO_COMPATIBLE_STYLE', e.message, [
      'relax or remove some entries from "avoid"',
      'loosen conflicting constraints',
      'broaden or drop an over-specific productType',
    ], { rejectedCount: e.rejectedCount });
  }
  if (e instanceof CompareError) {
    // mirror the token/state tools: an unknown style id is STYLE_NOT_FOUND + near-miss suggestions
    const m = /unknown (?:secondary )?style '([^']+)'/.exec(e.message);
    if (m && m[1]) return new ToolError('STYLE_NOT_FOUND', e.message, nearestIds(m[1], repo.allStyles().map((s) => s.id)));
    return new ToolError('INVALID_INPUT', e.message);
  }
  return new ToolError('INVALID_INPUT', e instanceof Error ? e.message : String(e));
}

export function registerTools(server: McpServer, repo: CatalogRepository): void {
  server.registerTool('start_ui_design', {
    title: 'Start a UI design',
    description: 'Call first, before writing HTML, CSS or JSX for any new page or screen (landing page, dashboard, docs, settings, product page, form), once per page. Given the product context and, if known, pageRole, return in one call: the top three directions, the chosen style\'s look (color, type, surface, shape, space, motion, imagery), six moods with scenes to build the page from, how to decide the layout from this product (a style never says what goes where), the must-haves of the page, the authored fonts and up to two alternative pairings with paste-ready <link> tags and CSS font stacks, a photo plan (whether to use photos, what to look for on Unsplash or Pexels, and how to credit them), a copy brief (voice, button, empty-state and error rules, and five template lines to watch for on this kind of page) and the next calls with their arguments. Pass styleId to build with a style other than the top-ranked one. Offline and deterministic: the server searches and fetches nothing; the host picks the photos and writes the page.',
    inputSchema: { ...productContextShape, locale: LOCALE.optional(), styleId: z.string().min(1).max(100).describe('build with this catalog style instead of the top-ranked direction').optional() },
    annotations: READ_ONLY,
  }, async (args): Promise<ToolResult> => {
    try {
      const result = startUiDesign(args as StartUiDesignInput, repo);
      return ok(result as unknown as Record<string, unknown>, renderStartUiDesign(result));
    } catch (e) { return errorResult(toToolError(e, repo)); }
  });

  server.registerTool('recommend_design_direction', {
    title: 'Recommend a design direction',
    description: 'Call after start_ui_design when you need more than its three directions, the full score breakdown or the rejected styles. Given product context, return scored style candidates with reason codes, rejected styles with reasons, secondary pairings, assumptions and confidence. Evidence-provider: the host model makes the final pick. The "tone" field (named "tone", not "tones") is an ARRAY of zero or more of: calm, technical, trustworthy, premium, editorial, playful, bold, experimental. Each candidate.score already includes adjustments (soft penalties, repeated-use load, closeness to avoided styles) that are not itemized in scoreBreakdown. The "ranking" field says why candidates[0] outranks the next style, or reports a tie; list the most important tone first because tone order is weighted. Each candidate.look says how the style looks in one line, names the ways to express it and the treatments that work against it; read look.resourceUri for the full look. A style never prescribes a layout: design that from the product. The top-level mustHaves lists the elements the resolved product type requires (for example price, variant choice, add to cart, and delivery details on a commerce product page) with the zone each must sit in, whatever the style. Pass the same productType to audit_page_structure to find the ones a built page is missing.',
    inputSchema: { ...productContextShape, locale: LOCALE.optional(), candidateLimit: z.number().int().min(1).max(10).optional() },
    annotations: READ_ONLY,
  }, async (args): Promise<ToolResult> => {
    try {
      const result = recommendDesignDirection(args as ProductContext, repo);
      if (result.candidates.length === 0) {
        throw new ToolError('NO_COMPATIBLE_STYLE', 'No style satisfies all the hard constraints (every candidate was rejected).', [
          'relax or remove some entries from "avoid"',
          'loosen conflicting constraints',
          'broaden or drop an over-specific productType',
        ], { rejectedCount: result.rejected.length });
      }
      return ok(result as unknown as Record<string, unknown>, renderRecommend(result), result.candidates.map((c) => c.resourceUri));
    } catch (e) { return errorResult(toToolError(e, repo)); }
  });

  server.registerTool('compare_design_directions', {
    title: 'Compare design directions',
    description: 'Call after start_ui_design or recommend_design_direction when two to four candidate directions need a side-by-side comparison before you pick one. Compare 2-4 directions across product fit, repeated-use suitability, density, trust, distinctiveness, accessibility risk, motion and maintenance. Returns each direction\'s favorable conditions and likely failure mode — never a single winner.',
    inputSchema: {
      directions: z.array(z.object({ primaryStyleId: z.string(), secondaryStyleId: z.string().optional() })).min(2).max(4),
      product: z.object(productContextShape).optional(),
      locale: LOCALE.optional(),
    },
    annotations: READ_ONLY,
  }, async (args): Promise<ToolResult> => {
    try {
      const result = compareDirections(args as Parameters<typeof compareDirections>[0], repo);
      return ok(result as unknown as Record<string, unknown>, renderCompare(result),
        result.directions.map((d) => `webstylebook://styles/${d.primaryStyleId}`));
    } catch (e) { return errorResult(toToolError(e, repo)); }
  });

  server.registerTool('search_design_references', {
    title: 'Search real-world design references',
    description: 'Call when the chosen direction needs a few real-world examples to study before you design a section. Search the bundled, attributed real-world design reference library. Query text is matched deterministically against titles, ids, categories, tags, and localized analysis. category is an exact filter; every supplied tag must match case-insensitively. Returns concise localized observations and resource links, never screenshots or brand assets.',
    inputSchema: {
      query: z.string().trim().min(1).max(200).optional(),
      category: z.enum(REFERENCE_CATEGORIES).optional(),
      tags: z.array(z.string().trim().min(1).max(80)).max(8).optional(),
      limit: z.number().int().min(1).max(20).optional(),
      locale: LOCALE.optional(),
    },
    annotations: READ_ONLY,
  }, async (args): Promise<ToolResult> => {
    try {
      const result = searchDesignReferences(args, repo);
      const locale = args.locale ?? 'en';
      return ok(
        result as unknown as Record<string, unknown>,
        renderReferenceSearch(result),
        result.results.map((reference) => reference.resourceUri),
        referenceLabels[locale].resources,
      );
    } catch (e) { return errorResult(toToolError(e, repo)); }
  });

  server.registerTool('get_design_reference', {
    title: 'Get one real-world design reference',
    description: 'Call after search_design_references for each reference you selected. Return one complete localized design reference with observed palette, layout, interaction, motion, normalized tokens, source revision, CC BY attribution, adaptation notice, and original-site rights notice. Use it as research evidence; do not copy or redistribute excluded screenshots, brand assets, copy, typefaces, or visual identity.',
    inputSchema: {
      referenceId: z.string().trim().min(1).max(100),
      locale: LOCALE.optional(),
    },
    annotations: READ_ONLY,
  }, async (args): Promise<ToolResult> => {
    try {
      const reference = repo.getReference(args.referenceId);
      if (!reference) {
        throw new ToolError(
          'REFERENCE_NOT_FOUND',
          `unknown design reference '${args.referenceId}'`,
          nearestIds(args.referenceId, repo.allReferences().map((item) => item.id)),
        );
      }
      const locale = args.locale ?? 'en';
      const detail = getDesignReferenceDetail(reference, locale, repo);
      return ok(
        detail as unknown as Record<string, unknown>,
        renderReferenceDetail(detail, locale),
        [`webstylebook://references/${reference.id}`],
        referenceLabels[locale].resources,
      );
    } catch (e) { return errorResult(toToolError(e, repo)); }
  });

  server.registerTool('get_design_improvement_plan', {
    title: 'Improve an existing UI: decide, implement, compare and report',
    description: 'Call first when the task is to improve or fix an existing UI. Default entry point for an existing-UI improvement request. Returns selected source-backed design foundations plus an executable host workflow: capture before, decide using conditional remedies and counterexamples, edit real source, verify matched after states, and report. Include context with the user task and observed target conditions; use workflow.planHash with validate_design_improvement_result to finish. Omitting context permits knowledge discovery, not completion. Select by foundationIds, concerns, surface or category (AND across dimensions, OR within concerns); bounded to 12 entries with omitted matches listed. The host AI performs edits and captures; this offline read-only MCP cannot edit files or certify visual quality. Preserve behavior and product identity; do not require a new style or stop at a review unless the user requested review only.',
    inputSchema: improvementPlanInputShape,
    annotations: READ_ONLY,
  }, async (args): Promise<ToolResult> => {
    try {
      const plan = planDesignImprovement(args, repo);
      return ok(plan, renderImprovementPlan(plan), plan.foundations.map((entry) => entry.resourceUri));
    } catch (error) { return errorResult(toToolError(error, repo)); }
  });

  server.registerTool('validate_design_improvement_result', {
    title: 'Check implementation evidence and compose a before/after improvement report',
    description: 'Call last in an existing-UI improvement, after editing the source and capturing matched after states. Finish the existing-UI improvement workflow. Supply the exact get_design_improvement_plan query and its workflow.planHash, immutable before/fresh after captures under the planned conditions, source identities, changes with real file/diff references, observed visual/behavior/preservation/accessibility checks, per-target outcomes and limitations. Returns completion.status complete/needs-work/no-change, normalized unsupported claims, nextActions and a localized reportMarkdown with paired artifact links. Proposals, missing implementation evidence, mismatched captures, skipped targets, unsupported PASS and regressions cannot complete. Static preservation alone is insufficient. This offline tool validates host-supplied coverage and consistency only: it does not read artifacts or judge pixels, interactions, aesthetics or usability independently. Complete means the submitted evidence contract is satisfied, not independently certified improvement. Follow nextActions instead of stopping at findings.',
    inputSchema: {
      plan: z.object(improvementPlanInputShape).strict(),
      expectedPlanHash: z.string().regex(/^sha256:[0-9a-f]{64}$/).describe('workflow.planHash from get_design_improvement_plan'),
      submission: improvementSubmissionSchema,
    },
    annotations: READ_ONLY,
  }, async (args): Promise<ToolResult> => {
    try {
      const result = validateDesignImprovementResult(args, repo);
      return ok(result, JSON.stringify(result, null, 2));
    } catch (error) { return errorResult(toToolError(error, repo)); }
  });

  server.registerTool('get_design_principle_plan', {
    title: 'Plan relevant design principles',
    description: 'Call before a flow of several screens to plan them, or, when the user asks for a review, with phase validation to check placement and hierarchy. Select a small set of practical visual-design principles for intent and iteration, semantic hierarchy, adaptive layout and density, typography and localization, tokens and themes, accessible interaction, and complete states and recovery. Filter by design concerns, surface, phase, or explicit ids. Returns placement guidance, application steps, verification checks, cautions, related principles, and deterministic relevance scores.',
    inputSchema: {
      principleIds: z.array(z.string().min(1).max(100)).max(12).optional(),
      concerns: z.array(z.enum(DESIGN_CONCERNS)).max(10).optional(),
      surface: z.enum(UX_SURFACES).optional(),
      phase: z.enum(UX_PHASES).optional(),
      matchMode: z.enum(PRINCIPLE_MATCH_MODES)
        .describe('ranked-union scores any matched selector dimension; all-selectors requires every supplied dimension and may return no matches')
        .optional(),
      limit: z.number().int().min(1).max(12).optional(),
      locale: LOCALE.optional(),
    },
    annotations: READ_ONLY,
  }, async (args): Promise<ToolResult> => {
    try {
      const plan = planDesignPrinciples(args as DesignPrinciplePlanInput, repo);
      return ok(
        plan as unknown as Record<string, unknown>,
        renderDesignPrinciplePlan(plan),
        plan.principles.map((principle) => principle.resourceUri),
        designPrincipleFallbackLabels[plan.query.locale].resources,
      );
    } catch (e) { return errorResult(toToolError(e, repo)); }
  });

  server.registerTool('get_ux_principle_plan', {
    title: 'Plan relevant UX principles',
    description: 'Call while improving a page to find the laws behind what you observed (symptoms), or, when the user asks for a review, with phase validation to check that a visitor can do what they came for. Select a small, evidence-labeled set of UX principles for observed symptoms, a target outcome, surface, design phase, or explicit principle ids; symptoms rank first. Returns design questions, application steps, verification checks, cautions, references, relevance scores, and inspect: how to look for each law on a real page (the question to ask, checks you can run, checks only research answers, and when it does not apply). Treat the result as decision prompts rather than universal laws.',
    inputSchema: {
      principleIds: z.array(z.string().min(1).max(100)).max(12).optional(),
      outcomes: z.array(z.enum(UX_OUTCOMES)).max(8).optional(),
      symptoms: z.array(z.enum(UX_SYMPTOMS)).max(8)
        .describe('what you observed on the page (from audit_rendered_ux or your walkthrough); ranks the laws that bear on it first')
        .optional(),
      surface: z.enum(UX_SURFACES).optional(),
      phase: z.enum(UX_PHASES).optional(),
      matchMode: z.enum(PRINCIPLE_MATCH_MODES)
        .describe('ranked-union scores any matched selector dimension; all-selectors requires every supplied dimension and may return no matches')
        .optional(),
      limit: z.number().int().min(1).max(12).optional(),
      locale: LOCALE.optional(),
    },
    annotations: READ_ONLY,
  }, async (args): Promise<ToolResult> => {
    try {
      const plan = planUxPrinciples(args as UxPrinciplePlanInput, repo);
      return ok(
        plan as unknown as Record<string, unknown>,
        renderPrinciplePlan(plan),
        plan.principles.map((principle) => principle.resourceUri),
        principleFallbackLabels[plan.query.locale].resources,
      );
    } catch (e) { return errorResult(toToolError(e, repo)); }
  });

  server.registerTool('get_design_audit_plan', {
    title: 'Build an evidence-backed design audit plan',
    description: 'Call when the user asks for a review or an audit, not on every new page, to get the checks to verify. Return a localized, surface-aware audit checklist with stable check ids, severity, applicability, required evidence, remediation, verdict definitions, user-facing content checks, selected principle checks, and UI-state coverage. The host should confirm audit coverage and change depth with the user before choosing includeGroups. Include the opt-in "structure" group (with styleId) to add automated checks for generic page patterns, answered by audit_page_structure; add productType to that group for one check per product must-have. Include "copy" (answered by audit_copy; productType adds voice checks), "assets" (fonts and images, answered by audit_page_structure) "craft" (type, line breaks, color, spacing and assets measured on the rendered page, answered by audit_rendered_craft) and "interaction-states" (hover, focus and disabled rules, answered by audit_page_structure with includeGroups, and hover feedback recorded by audit_rendered_checks) and "themes" (text contrast and color-scheme in the dark theme, focus in forced-colors mode, answered by audit_rendered_checks on renders made in those themes) the same way. audit_rendered_checks also answers no-horizontal-scroll, body-text-meets-contrast and keyboard-focus-is-visible of the default groups from the probe and your screenshots. Each selected design or UX principle adds one check per verify sentence (principle-<design|ux>-<id>-verify-<n>) that names the evidence method it accepts: static, browser, agent-review, or participant/analytics; an agent run of its own never answers a sentence that needs participants. This tool does not inspect a project: the host must collect actual rendered/code/interaction evidence, and missing evidence is NOT_VERIFIED rather than PASS.',
    inputSchema: auditPlanInputShape,
    annotations: READ_ONLY,
  }, async (args): Promise<ToolResult> => {
    try {
      const plan = planDesignAudit(args as DesignAuditPlanInput, repo);
      return ok(
        plan as unknown as Record<string, unknown>,
        renderAuditPlan(plan),
        plan.resourceUris,
        auditFallbackLabels[plan.query.locale].resources,
      );
    } catch (e) { return errorResult(toToolError(e, repo)); }
  });

  server.registerTool('audit_page_structure', {
    title: 'Audit a built page for generic structural patterns',
    description: `Call when the user asks for a review of a page, with its rendered HTML and CSS, to find generic template patterns and missing must-haves. Deterministically inspect submitted page markup (offline; the server never reads files) for the generic SaaS template (centered hero over a gradient blob, all-text centered stack, stock-photo hero, logo strip, "trusted by" band, icon feature cards, testimonial carousel, generic closing CTA banner and the page skeleton they form); with styleId, a pattern that style is built on is not reported. With productType, it also reports which of that product type's must-haves (the same list recommend_design_direction returns) the page is missing (FIX_NOW) or keeps off its first screen, which is estimated from markup (RISK); mustHaveConditions sets named must-haves aside, with a reason, where the page does not need them. Pass the rendered HTML (for example document.documentElement.outerHTML) and the page's CSS text; Tailwind utility classes are understood without the stylesheet. Each finding names the location, the observed values, and what to do about it. Also returns evidence and results shaped for validate_design_audit_result with the "structure" audit group. Each finding carries a claim: a generic pattern is only a shape observation, returned as NOT_VERIFIED until you judge against the page's task whether it gets in the way and submit that judgment as manual evidence; a missing must-have is a required-element result. An assets section checks fonts (declared web fonts are loaded, set font-display: swap and, with styleId, are the style's or its pairings') and images (placeholders, unknown hosts, Unsplash/Pexels credits, alt, reserved size) with evidence and results for the "assets" audit group. includeGroups ["interaction-states"] adds interactionStates: :hover, :focus-visible and :disabled rules for controls. Declared-style heuristics, not a browser: a clean result is not a design pass. Limits: html ${PAGE_LIMITS.htmlChars} characters, ${PAGE_LIMITS.cssFiles} stylesheets, ${PAGE_LIMITS.cssTotalChars} CSS characters in total.`,
    inputSchema: {
      html: z.string().min(1).max(PAGE_LIMITS.htmlChars),
      css: z.array(z.string().max(PAGE_LIMITS.cssChars)).max(PAGE_LIMITS.cssFiles).optional(),
      styleId: z.string().min(1).max(100).optional(),
      productType: z.enum(PRODUCT_TYPES).describe('the product type passed to start_ui_design; adds its must-have checks').optional(),
      mustHaveConditions: mustHaveConditionsSchema.optional(),
      targetId: z.string().trim().min(1).max(160).optional(),
      viewportWidth: z.number().int().min(PAGE_LIMITS.viewportMin).max(PAGE_LIMITS.viewportMax).optional(),
      locale: LOCALE.optional(),
      includeGroups: z.array(z.enum(STRUCTURE_OPT_IN_GROUPS)).max(STRUCTURE_OPT_IN_GROUPS.length).describe('opt-in groups to answer as well: "interaction-states" checks the hover, focus and disabled rules').optional(),
    },
    annotations: READ_ONLY,
  }, async (args): Promise<ToolResult> => {
    try {
      const result = auditPageStructure(args, repo);
      return ok(
        result as unknown as Record<string, unknown>,
        renderStructureAudit(result, args.locale ?? 'en'),
        result.styleId ? [`webstylebook://styles/${result.styleId}`] : [],
      );
    } catch (e) { return errorResult(toToolError(e, repo)); }
  });

  server.registerTool('audit_copy', {
    title: 'Audit page copy for template lines',
    description: `Call once after writing a page's text, with its rendered HTML (or the copy as text), to find template lines and unsourced claims. Check the visible text against the ${COPY_PATTERNS.length} copy patterns of webstylebook://copy/patterns/{locale} and, with productType, that product's voice (Korean register, sentence length). Returns each finding with its location (a selector, or a line for text), the matched text and how to fix it, plus evidence and results for the "copy" group of get_design_audit_plan (pass the same locale and productType). A template line is an observation, NOT_VERIFIED until you judge it against the page; an unsourced user count or percentage outcome is FIX_NOW. Deterministic and offline: pattern matching, not a reading, so a clean result does not mean the copy is good.`,
    inputSchema: {
      html: z.string().min(1).max(PAGE_LIMITS.htmlChars).describe('rendered page HTML; pass this or text').optional(),
      css: z.array(z.string().max(PAGE_LIMITS.cssChars)).max(PAGE_LIMITS.cssFiles).describe('page CSS, so that hidden text is skipped').optional(),
      text: z.union([z.string().min(1).max(COPY_LIMITS.textChars), z.array(z.string().max(4000)).min(1).max(COPY_LIMITS.textItems)]).describe('plain copy, one string split into lines or one entry per text unit; no evidence is returned').optional(),
      locale: LOCALE.optional(),
      productType: z.enum(PRODUCT_TYPES).describe('adds the voice checks of this product type').optional(),
      targetId: z.string().trim().min(1).max(160).optional(),
    },
    annotations: READ_ONLY,
  }, async (args): Promise<ToolResult> => {
    try {
      const result = auditCopy(args as AuditCopyInput, repo);
      return ok(result as unknown as Record<string, unknown>, renderCopyAudit(result));
    } catch (e) { return errorResult(toToolError(e, repo)); }
  });

  server.registerTool('audit_rendered_craft', {
    title: 'Measure type, line breaks, color, spacing and assets on the rendered page',
    description: `Call when the user asks for a review of the finish, or to improve an existing page, after it renders, to measure its craft: type, line breaks, color, spacing and assets. Checks type pairing and script harmony, tracking and leading by size, few sizes with clear steps, line breaks (Korean mid-word breaks, very short last lines of headings, one-word last lines of short paragraphs, sideways scroll), color restraint and spacing rhythm, consistent icons, image treatments and figures, and the comparison with reference pages. First run the probe from ${CRAFT_PROBE_URI} (an expression for page.evaluate or a DevTools console; ${CRAFT_PROBE_PLAYWRIGHT_URI} is a Playwright function) in the rendered page after fonts load, at a phone width and a wide one, and pass each result in measurements. Pass the same probe's results from two or three reference pages in reference to get the differences to decide. Returns per-viewport verdicts and findings, and evidence and results for the "craft" group of get_design_audit_plan. ${CRAFT_GUIDE_URI}/{locale} lists the techniques, checks and bands. Deterministic and offline: the server never sees the page, and a PASS means a measured value sits inside its band, not that the page is beautiful.`,
    inputSchema: {
      measurements: z.array(zCraftMeasurement).min(1).max(CRAFT_LIMITS.measurements).describe('what the probe returned, one per viewport; set targetId to match the audit targets, at most 64 characters to keep the result within its 16 KiB budget'),
      reference: z.array(z.object({
        name: z.string().trim().min(1).max(120),
        url: z.string().max(2000).optional(),
        measurements: z.array(zCraftMeasurement).min(1).max(CRAFT_LIMITS.referenceMeasurements),
      })).max(CRAFT_LIMITS.references).describe('the same probe run on reference pages for the same page role, at the same viewports').optional(),
      locale: LOCALE.optional(),
      pageRole: z.enum(PAGE_ROLES).describe('the page role passed to start_ui_design; brand and editorial roles add the system-face and heading-size checks').optional(),
    },
    annotations: READ_ONLY,
  }, async (args): Promise<ToolResult> => {
    try {
      const result = auditRenderedCraft(args as AuditRenderedCraftInput);
      return ok(result as unknown as Record<string, unknown>, renderCraftAudit(result));
    } catch (e) { return errorResult(toToolError(e, repo)); }
  });

  server.registerTool('audit_rendered_ux', {
    title: 'Find UX-law candidates on the rendered page: target size, choices, emphasis, form labels and errors',
    description: `Call while improving or checking an existing page, after it renders, to find where UX laws may be broken before you walk through the task. Run the probe from ${CRAFT_PROBE_URI} (or ${CRAFT_PROBE_PLAYWRIGHT_URI}) in the page at a narrow and a wide viewport (probe 2 adds measurement.ux) and pass what it returns; the server never opens the page. Measures targets under 24×24 px without clear space (WCAG 2.5.8), decisions with many options, competing filled actions in the first view, fields without a name or named only by a placeholder, long ungrouped forms, text fields that hold email, phone or URL, personal-data fields without autocomplete, and errors that are missing, untied or say nothing about the fix. Returns candidates, not verdicts: each signal names its symptom, the UX laws and design principles that bear on it, a priority hint (P0 blocks the task to P3 visual finish) and the action that confirms it on the page, plus what the probe cannot see (states after submit, keyboard, timing) and the get_ux_principle_plan call for the symptoms. Read-only and offline.`,
    inputSchema: {
      measurements: z.array(zCraftMeasurement).min(1).max(UX_LIMITS.measurements).describe('what the probe returned, one per viewport (narrow and wide); measurement.ux is required, so use probe 2 or later'),
      surface: z.enum(UX_SURFACES).describe('the surface being improved, passed on to the get_ux_principle_plan call it suggests').optional(),
      locale: LOCALE.optional(),
    },
    annotations: READ_ONLY,
  }, async (args): Promise<ToolResult> => {
    try {
      const result = auditRenderedUx(args as AuditRenderedUxInput);
      return ok(result as unknown as Record<string, unknown>, renderUxAudit(result));
    } catch (e) { return errorResult(toToolError(e, repo)); }
  });

  server.registerTool('audit_rendered_checks', {
    title: 'Answer overflow, contrast, focus, hover and theme checks from the rendered page',
    description: `Call during a review, after the page renders, to answer audit-plan checks that only the rendered page settles. Run the probe from ${CRAFT_PROBE_URI} (or ${CRAFT_PROBE_PLAYWRIGHT_URI}; probe 3 or later) at up to ${RENDERED_LIMITS.measurements} widths, one in each band of ≤390px, 391–1439px and ≥1440px, and pass each result in measurements. no-horizontal-scroll reads how far the page scrolls sideways and which elements stick out; body-text-meets-contrast reads text colors composited over their CSS backgrounds against WCAG AA (4.5:1, 3:1 for large text), leaving text over images or gradients unknown; keyboard-focus-is-visible reads what changed when the probe gave each control focus. Pass your own screenshots in screenshots (shows "page" for each viewport, "focus" after pressing Tab): a verdict that the plan asks a screenshot for stays NOT_VERIFIED without one. interaction-hover-feedback (opt-in "interaction-states" group, add it to checks) records the controls you pointed at with the mouse at the wider widths (a phone has no hover): pass shows "hover" with the selector and whether it changed. The theme-* checks (opt-in "themes" group, probe 4) read the same contrast and focus on a render made with prefers-color-scheme: dark or the page's own dark theme on, and with forced-colors: active (Playwright page.emulateMedia, or the Rendering panel of Chrome DevTools). Ask them in a call of their own with up to ${RENDERED_LIMITS.themeMeasurements} measurements: the light renders, answered NOT_APPLICABLE, and the dark and forced-colors ones, whose default checks take another call; each target carries the theme the probe recorded. Returns evidence and results for validate_design_audit_result, one target per measurement, and the bands still missing. Read-only and offline: the server never opens the page or the images.`,
    inputSchema: {
      measurements: z.array(zCraftMeasurement).min(1).max(RENDERED_LIMITS.themeMeasurements).describe(`what the probe returned, one per render: up to ${RENDERED_LIMITS.measurements}, or ${RENDERED_LIMITS.themeMeasurements} in a call of only theme-* checks; set targetId to match the audit targets, at most 64 characters to keep the result within its ${RENDERED_CHECKS_BUDGET_BYTES / 1024} KiB budget`),
      checks: z.array(z.enum(RENDERED_CHECK_IDS)).min(1).max(RENDERED_CHECK_IDS.length).describe('the checks to answer; default no-horizontal-scroll, body-text-meets-contrast and keyboard-focus-is-visible. Add interaction-hover-feedback for the interaction-states group; the theme-* checks of the themes group take a call of their own').optional(),
      screenshots: z.array(z.object({
        targetId: z.string().trim().min(1).max(160).describe('a targetId of the measurements'),
        shows: z.enum(SCREENSHOT_SUBJECTS).describe('page: the viewport as rendered; focus: after pressing Tab; hover: with the pointer on a control'),
        artifactRef: z.string().trim().min(1).max(200).describe('your own reference to the image, such as a file path'),
        selector: z.string().trim().min(1).max(200).describe('the control in the picture; required for hover').optional(),
        changed: z.boolean().describe('hover: the control looked different under the pointer than without it').optional(),
        contentHash: z.string().regex(/^sha256:[0-9a-f]{64}$/).optional(),
        capturedAt: z.string().trim().min(1).max(40).optional(),
      }).strict()).max(RENDERED_LIMITS.screenshots).optional(),
      locale: LOCALE.optional(),
    },
    annotations: READ_ONLY,
  }, async (args): Promise<ToolResult> => {
    try {
      const result = auditRenderedChecks(args as AuditRenderedChecksInput);
      return ok(result as unknown as Record<string, unknown>, renderRenderedChecks(result));
    } catch (e) { return errorResult(toToolError(e, repo)); }
  });

  const revisionSide = z.object({
    html: z.string().min(1).max(PAGE_LIMITS.htmlChars),
    css: z.array(z.string().max(PAGE_LIMITS.cssChars)).max(PAGE_LIMITS.cssFiles).optional(),
  }).strict();
  server.registerTool('compare_page_revisions', {
    title: 'Check that a redesign kept the original page\'s content and behavior',
    description: `Call after a redesign, with the original and the new HTML and CSS, to see what the redesign dropped. Compare the original page (before) with its redesign (after), offline and deterministically, and list what the redesign kept and what it dropped: links (normalized href), form fields per form with their labels, the radio, checkbox, and select option values each field offers, the buttons each form owns, form actions and inline handlers, test hooks (data-testid, data-test, data-cy), the scriptSelectors your scripts query, h1-h3 headings, images and figures, main/nav/footer landmarks, the visible word count (Korean, Chinese, and Japanese by character), and, with productType, the must-haves audit_page_structure finds. A lost link, field, handler, script hook, or must-have, or a form left without any submit button, is FIX_NOW (major), a lost test hook FIX_NOW (minor), and lost headings, figures, landmarks, options, or other form buttons, reworded headings, links, options, or buttons, and a redesign that keeps under ${REVISION_LIMITS.wordsMinRatio * 100}% of more than ${REVISION_LIMITS.wordsMinBefore} words are RISK. Put intended removals in acknowledged (kind option or control for options and form buttons) with a reason of at least ${REVISION_LIMITS.reasonMinChars} characters. Keep the original's rendered HTML and CSS before redesigning. Returns redesign-kept-<inventory> evidence and results that validate_design_audit_result accepts with a get_design_audit_plan query of revisionPreservation: true. Static markup, not a browser. Limits per page: html ${PAGE_LIMITS.htmlChars} characters, ${PAGE_LIMITS.cssFiles} stylesheets, ${PAGE_LIMITS.cssTotalChars} CSS characters in total.`,
    inputSchema: {
      before: revisionSide,
      after: revisionSide,
      scriptSelectors: z.array(z.string().trim().min(1).max(REVISION_LIMITS.selectorChars)).max(REVISION_LIMITS.scriptSelectors).optional(),
      productType: z.enum(PRODUCT_TYPES).describe('compares this product type\'s must-haves on both pages').optional(),
      acknowledged: z.array(z.object({
        kind: z.enum(REVISION_KINDS),
        key: z.string().trim().min(1).max(REVISION_LIMITS.keyChars),
        change: z.enum(REVISION_CHANGES),
        reason: z.string().max(REVISION_LIMITS.reasonChars),
      }).strict()).max(REVISION_LIMITS.acknowledged).optional(),
      targetId: z.string().trim().min(1).max(160).optional(),
      viewportWidth: z.number().int().min(PAGE_LIMITS.viewportMin).max(PAGE_LIMITS.viewportMax).optional(),
      locale: LOCALE.optional(),
    },
    annotations: READ_ONLY,
  }, async (args): Promise<ToolResult> => {
    try {
      const result = comparePageRevisions(args, repo);
      return ok(result as unknown as Record<string, unknown>, renderRevisions(result, args.locale ?? 'en'));
    } catch (e) { return errorResult(toToolError(e, repo)); }
  });

  server.registerTool('validate_design_audit_result', {
    title: 'Validate a design audit result contract',
    description: 'Call after collecting evidence for every check of a get_design_audit_plan plan, before you report the audit. Regenerate the requested audit plan, then deterministically validate target coverage, evidence references, required evidence types, verdict applicability, and contradictions between verdicts and evidence outcomes. This tool does not inspect artifacts or judge visual quality. It normalizes unsupported PASS/FIX_NOW/RISK claims to NOT_VERIFIED, preserves honest NOT_VERIFIED results, and returns stable plan/evidence/result hashes for comparable rechecks. A check that names a viewport counts only on a target in that range (mobile-renders-cleanly ≤390px, desktop-composition-holds ≥1280px; answer NOT_APPLICABLE on other targets), and no-horizontal-scroll is verified across its range only with narrow (≤390px), medium (391–1439px), and wide (≥1440px) targets. Checks about the result of an action (keyboard focus, reduced motion, form errors, navigation) need after-phase interaction evidence with a passed or failed outcome. Static and before-phase evidence must match its target route; input, after, and recovery evidence may record the route an interaction led to. NOT_APPLICABLE that cites passed, failed, or indeterminate evidence is NOT_VERIFIED; record a correction or re-run as new evidence that supersedes the old item with a reason. coverage.state is full only when every slot was reported and the plan\'s surfaces, required states, and viewport ranges were verified or listed in scopeExclusions with a reason; coverage.reportingState covers the submitted slots alone.',
    inputSchema: {
      plan: z.object(auditPlanInputShape),
      expectedPlanHash: z.string().regex(/^sha256:[0-9a-f]{64}$/).optional(),
      targets: z.array(z.object(auditTargetShape)).min(1).max(20),
      evidence: z.array(z.object(auditEvidenceShape)).max(500),
      results: z.array(z.object(submittedAuditResultShape)).max(1200),
      scopeExclusions: z.array(z.object(auditScopeExclusionShape)).max(100)
        .describe('justified gaps in the planned scope: {surface} for a whole planned surface, {surface, stateId} for one required state, or {checkId} for the viewport range of mobile-renders-cleanly, desktop-composition-holds, or no-horizontal-scroll; each needs a reason of at least 12 characters')
        .optional(),
    },
    annotations: READ_ONLY,
  }, async (args): Promise<ToolResult> => {
    try {
      const result = validateDesignAuditResult(args as ValidateDesignAuditResultInput, repo);
      return ok(
        result as unknown as Record<string, unknown>,
        renderAuditResultValidation(result, args.plan.locale ?? 'en'),
      );
    } catch (e) { return errorResult(toToolError(e, repo)); }
  });

  server.registerTool('get_ui_state_plan', {
    title: 'Plan UI states for a surface',
    description: 'Call before building a screen that shows data or forms, to get the loading, empty, error and other states it must cover. For a surface (data-table, form, checkout, chat, developer-console), return required / recommended / domain-specific states with triggers, must-show, must-not, accessibility and motion guidance, plus an implementation order. Covers the non-happy-path.',
    inputSchema: {
      surfaceId: z.string().describe(`surface id — one of: ${repo.listSurfaces().map((s) => s.id).join(' | ')}`),
      productContext: z.string().max(2000).optional(),
      domainSignals: z.array(z.string().max(200)).max(20).optional(),
      includeCategories: z.array(z.enum(STATE_CATEGORIES)).optional(),
      styleId: z.string().describe('optional catalog style id (see webstylebook://styles) to tailor state guidance').optional(),
      criticalOnly: z.boolean().optional(),
      locale: LOCALE.optional(),
    },
    annotations: READ_ONLY,
  }, async (args): Promise<ToolResult> => {
    try {
      if (args.styleId && !repo.getStyle(args.styleId)) {
        throw new ToolError('STYLE_NOT_FOUND', `unknown style '${args.styleId}'`, nearestIds(args.styleId, repo.allStyles().map((s) => s.id)));
      }
      const plan = planUiStates(args, repo);
      const uris = [...plan.required, ...plan.recommended, ...plan.domainSpecific].map((s) => s.resourceUri);
      return ok(plan as unknown as Record<string, unknown>, renderStatePlan(plan), uris);
    } catch (e) { return errorResult(toToolError(e, repo)); }
  });

  server.registerTool('compose_design_tokens', {
    title: 'Compose design tokens',
    description: 'Call after the first draft of the scene stands, to match its colors, type scale and spacing. Compile role-based design tokens in json / css-variables / tailwind / typescript, or as a DESIGN.md file (format "design-md", google-labs-code/design.md version alpha) that other agents and tools read: YAML tokens in the front matter or interleaved per section (designMd.tokenPlacement), localized prose around a look written in English, the style\'s Do\'s and Don\'ts, and designMd.productType must-haves (designMd.includeStructure: false leaves out the look and the must-haves). The server returns the file text in content and never writes a file; values DESIGN.md has no key for (a second color mode, status colors, motion) are listed in lossy. The other formats also return techniques: how to build the look in CSS. Colors come from a mood of the style: the one you name, else the first, or the first that is light or dark as colorMode asks; both also returns that mood with its ground and words traded. The rest comes from the visual contract, and contract only pins its version (contentHash from the manifest, revision from the style). Apply colors, typography, spacing, and fonts selected from another style as explicit overrides. Repairs are proposed separately; only acceptedRepairs are applied. locale controls content typography adaptation. No browser font availability or rendered appearance is claimed as verified.',
    inputSchema: z.object({
      primaryStyleId: z.string(),
      secondaryStyleId: z.string().optional(),
      accentOverride: z.string().regex(HEX_COLOR_INPUT, 'must be a 3/6/8-digit hex color')
        .describe('3, 6 or 8 hex digits; a missing # is added and an 8-digit alpha is kept. A translucent accent needs a contrast review on the rendered page.').optional(),
      format: z.enum(['json', 'css-variables', 'tailwind', 'typescript', 'design-md']),
      designMd: z.object({
        tokenPlacement: z.enum(DESIGN_MD_PLACEMENTS).optional(),
        includeProse: z.boolean().optional(),
        includeDoDont: z.boolean().optional(),
        includeStructure: z.boolean().optional(),
        productType: z.enum(PRODUCT_TYPES).describe('adds this product type\'s must-haves to the Layout section').optional(),
      }).strict().describe('only with format "design-md"').optional(),
      density: z.enum(['comfortable', 'compact']).optional(),
      colorMode: z.enum(['light', 'dark', 'both']).optional(),
      locale: LOCALE.optional(),
      contract: z.object({
        schema: z.string().min(1).max(100),
        contentHash: z.string().min(1).max(100).optional(),
        revision: z.string().min(1).max(100).optional(),
      }).strict().optional(),
      overrides: zVisualOverrides.optional(),
      acceptedRepairs: z.array(zVisualRepair).max(40).optional(),
      mood: z.string().min(1).max(60).describe('The id of one of the style\'s moods (start_ui_design and webstylebook://styles/{id} list them), or "original" for the website\'s own colors. Colors in overrides go on top, and the rest is matched to them.').optional(),
    }).strict(),
    annotations: READ_ONLY,
  }, async (args): Promise<ToolResult> => {
    try {
      if (!repo.getStyle(args.primaryStyleId)) {
        throw new ToolError('STYLE_NOT_FOUND', `unknown style '${args.primaryStyleId}'`, nearestIds(args.primaryStyleId, repo.allStyles().map((s) => s.id)));
      }
      const composed = composeDesignTokens(withMood(args, repo), repo, args.contract ? withoutSpecimenNotes : valuesOnly);
      const result = args.contract || composed.format === 'design-md' ? composed : withoutCompanion(composed as ComposeDesignTokensResult);
      if (result.format === 'design-md') {
        return ok(result as unknown as Record<string, unknown>, renderDesignMd(result as DesignMdTokensResult),
          [`webstylebook://styles/${args.primaryStyleId}`]);
      }
      return ok(result as unknown as Record<string, unknown>, renderTokens(result as ComposeDesignTokensResult), [`webstylebook://styles/${args.primaryStyleId}`]);
    } catch (e) { return errorResult(toToolError(e, repo)); }
  });

  server.registerTool('build_style_specimen', {
    title: 'Build a style specimen sheet for the host to capture',
    description: 'Call when you want to see a style in one of its moods before or beside the page. It returns one self-contained HTML sheet of the style\'s type roles, colors, controls and a surface, built from the same CSS variables compose_design_tokens returns, with a specimenHash and the viewports to capture (390×844 and 1440×900). The server never renders or screenshots: open the html in your browser, wait for fonts, capture each viewport, and call again with captures (specimenHash, width, height, artifactRef, fontsReady). The second call reports each capture as ok, stale, fonts-loading, unplanned or duplicate, lists missing widths, and once both are in returns a reference to cite in the expected field of the style-direction-is-visible screenshot evidence. The sheet shows a look, not a layout to copy. Read-only and offline; the browser loads the style\'s web fonts.',
    inputSchema: {
      styleId: z.string().min(1).max(100),
      mood: z.string().min(1).max(60).describe('one of the style\'s moods (start_ui_design and webstylebook://styles/{id} list them), or "original" for the website\'s own colors').optional(),
      colorMode: z.enum(['light', 'dark']).describe('without mood: the first mood on a light or dark ground').optional(),
      locale: LOCALE.optional(),
      captures: z.array(z.object({
        specimenHash: z.string().min(1).max(100).describe('identity.specimenHash of the html you captured'),
        width: z.number().int().min(200).max(4000),
        height: z.number().int().min(200).max(40000),
        artifactRef: z.string().trim().min(1).max(500).describe('your own reference to the image, such as a file path'),
        fontsReady: z.boolean().describe('document.fonts.ready had resolved before the capture'),
        contentHash: z.string().regex(/^sha256:[0-9a-f]{64}$/).optional(),
      }).strict()).max(SPECIMEN_MAX_CAPTURES).optional(),
    },
    annotations: READ_ONLY,
  }, async (args): Promise<ToolResult> => {
    try {
      if (!repo.getStyle(args.styleId)) {
        throw new ToolError('STYLE_NOT_FOUND', `unknown style '${args.styleId}'`, nearestIds(args.styleId, repo.allStyles().map((s) => s.id)));
      }
      const result = buildStyleSpecimen(args, repo);
      return ok(result as unknown as Record<string, unknown>, renderStyleSpecimen(result), [`webstylebook://styles/${args.styleId}`]);
    } catch (e) { return errorResult(toToolError(e, repo)); }
  });
}

function lookLine(look: StyleLookSummary): string {
  return `look: ${look.essence} Moods: ${look.moods.join('; ')}.`;
}

function renderRecommend(r: RecommendationResult): string {
  const lines = ['# Design direction (scored evidence)'];
  const must = r.mustHaves;
  if (must.items.length) {
    lines.push('', `## Must-haves — ${must.productType} (${must.page})`,
      ...must.items.map((item) => `- **${item.name}** (${item.id}) — ${item.placement} ${item.build}`), must.rule, '');
  } else {
    lines.push('', must.rule, '');
  }
  for (const c of r.candidates) {
    lines.push(`- ${c.score.toFixed(2)} **${c.styleId}** — ${c.matched.join(' · ')}`);
    if (c.look) lines.push(`  ${lookLine(c.look)}`);
  }
  if (r.ranking) lines.push('', `Ranking: ${r.ranking.explanation}`);
  if (r.pairings.length) lines.push('', 'Secondary pairings:', ...r.pairings.map((p) => `- ${p.styleId} → ${p.role.join(', ')}`));
  if (r.rejected.length) lines.push('', `Rejected (${r.rejected.length}), e.g.: ${r.rejected.slice(0, 3).map((x) => `${x.styleId} (${x.reasonCodes.join(',')})`).join('; ')}`);
  lines.push('', `Confidence: ${r.confidence}${r.compromised ? ' (compromised — constraints relaxed)' : ''}`);
  if (r.resolvedContext.assumptions.length) lines.push(`Assumptions: ${r.resolvedContext.assumptions.join('; ')}`);
  lines.push('', r.guidance);
  return lines.join('\n');
}

function renderCompare(r: CompareResult): string {
  const lines = ['# Direction comparison'];
  for (const d of r.directions) {
    lines.push(`\n## ${d.primaryStyleId}${d.secondaryStyleId ? ` + ${d.secondaryStyleId}` : ''}`);
    lines.push(`- product fit ${d.axes.productFit} · repeated-use ${d.axes.repeatedUseSuitability} · density ${d.axes.informationDensity} · trust ${d.axes.trust}`);
    lines.push(`- distinctiveness ${d.axes.visualDistinctiveness} · a11y risk ${d.axes.accessibilityRisk} · motion ${d.axes.motionIntensity} · maintenance ${d.axes.maintenanceRisk}`);
    lines.push(`- failure mode: ${d.likelyFailureMode}`);
  }
  lines.push('', r.note);
  return lines.join('\n');
}

const referenceLabels: Record<Lang, {
  searchTitle: string;
  matches: string;
  showing: string;
  noMatches: string;
  tags: string;
  palette: string;
  layout: string;
  interaction: string;
  motion: string;
  source: string;
  rights: string;
  resources: string;
}> = {
  en: {
    searchTitle: 'Design references', matches: 'Matches', showing: 'showing',
    noMatches: 'No references matched the supplied filters.', tags: 'Tags', palette: 'Palette',
    layout: 'Layout', interaction: 'Interaction', motion: 'Motion', source: 'Source',
    rights: 'Rights', resources: 'Resources',
  },
  ko: {
    searchTitle: '디자인 레퍼런스', matches: '검색 결과', showing: '표시',
    noMatches: '입력한 조건에 맞는 레퍼런스가 없습니다.', tags: '태그', palette: '팔레트',
    layout: '레이아웃', interaction: '인터랙션', motion: '모션', source: '출처',
    rights: '권리', resources: '리소스',
  },
  ja: {
    searchTitle: 'デザインリファレンス', matches: '検索結果', showing: '表示',
    noMatches: '指定した条件に一致するリファレンスはありません。', tags: 'タグ', palette: 'パレット',
    layout: 'レイアウト', interaction: 'インタラクション', motion: 'モーション', source: '出典',
    rights: '権利', resources: 'リソース',
  },
};

function renderReferenceSearch(result: SearchDesignReferencesResult): string {
  const labels = referenceLabels[result.query.locale];
  const lines = [
    `# ${labels.searchTitle}`,
    `${labels.matches}: ${result.totalMatches} (${labels.showing}: ${result.returned})`,
  ];
  for (const reference of result.results) {
    lines.push(
      '',
      `- **${reference.title}** (${reference.category}) — ${reference.summary}`,
      `  ${labels.tags}: ${reference.tags.join(', ')}`,
    );
  }
  if (!result.results.length) lines.push('', labels.noMatches);
  return lines.join('\n');
}

function renderReferenceDetail(detail: DesignReferenceDetail, locale: Lang): string {
  const labels = referenceLabels[locale];
  const { reference, attribution } = detail;
  return [
    `# ${reference.title}`,
    `${reference.category} · ${labels.tags}: ${reference.tags.join(', ')}`,
    '',
    reference.analysis.notes,
    `- ${labels.palette}: ${reference.analysis.palette}`,
    `- ${labels.layout}: ${reference.analysis.layout}`,
    `- ${labels.interaction}: ${reference.analysis.interaction}`,
    `- ${labels.motion}: ${reference.analysis.motion}`,
    '',
    `${labels.source}: ${attribution.sourceName} (${attribution.sourceLicense.name}) — ${reference.sourceSpecUrl}`,
    attribution.adaptationNotice,
    `${labels.rights}: ${attribution.rightsNotice}`,
  ].join('\n');
}

function renderStatePlan(p: UiStatePlan): string {
  const lines = [`# UI states — ${p.surfaceId}`];
  const fmt = (label: string, arr: { id: string; name: string }[]) => arr.length ? `${label}: ${arr.map((s) => s.id).join(', ')}` : '';
  lines.push(fmt('Required', p.required), fmt('Recommended', p.recommended), fmt('Domain-specific', p.domainSpecific));
  lines.push('', `Implementation order: ${p.implementationOrder.join(' → ')}`);
  if (p.styleNote) lines.push('', p.styleNote);
  if (p.unresolvedQuestions.length) lines.push('', `Unresolved: ${p.unresolvedQuestions.join(' ')}`);
  return lines.filter(Boolean).join('\n');
}

const auditFallbackLabels: Record<Lang, {
  title: string;
  checks: string;
  surfaces: string;
  evidence: string;
  verdicts: string;
  stateCoverage: string;
  required: string;
  recommended: string;
  none: string;
  resources: string;
  planHash: string;
  catalog: string;
}> = {
  en: {
    title: 'Design audit plan', checks: 'Checks', surfaces: 'Surfaces', evidence: 'evidence',
    verdicts: 'Verdicts', stateCoverage: 'State coverage', required: 'required',
    recommended: 'recommended', none: 'none', resources: 'Resources',
    planHash: 'Plan hash', catalog: 'Catalog',
  },
  ko: {
    title: '디자인 감사 계획', checks: '검사', surfaces: '화면', evidence: '증거',
    verdicts: '판정', stateCoverage: '상태 범위', required: '필수',
    recommended: '권장', none: '없음', resources: '리소스',
    planHash: '계획 해시', catalog: '카탈로그',
  },
  ja: {
    title: 'デザイン監査プラン', checks: '検査', surfaces: '画面', evidence: '証拠',
    verdicts: '判定', stateCoverage: '状態カバレッジ', required: '必須',
    recommended: '推奨', none: 'なし', resources: 'リソース',
    planHash: 'プランハッシュ', catalog: 'カタログ',
  },
};

function renderAuditPlan(plan: DesignAuditPlan): string {
  const labels = auditFallbackLabels[plan.query.locale];
  const structureChecks = plan.coverage.structureChecks;
  const revisionChecks = plan.coverage.revisionChecks;
  const lines = [
    `# ${labels.title}`,
    revisionChecks !== undefined
      ? `${labels.checks}: redesign-kept ${revisionChecks}`
      : structureChecks === undefined
        ? `${labels.checks}: ${plan.coverage.includedChecks}/${plan.coverage.catalogChecks}`
        : `${labels.checks}: ${plan.coverage.includedChecks - structureChecks}/${plan.coverage.catalogChecks} + structure ${structureChecks}`,
    `${labels.surfaces}: ${plan.query.surfaces.join(', ')}`,
    `${labels.catalog}: ${plan.identity.catalogVersion} (${plan.identity.catalogContentHash})`,
    `${labels.planHash}: ${plan.identity.planHash}`,
    '',
    plan.evidenceRule,
    `${labels.verdicts}: ${plan.verdicts.map((verdict) => verdict.id).join(' / ')}`,
  ];
  for (const check of plan.checks) {
    lines.push(
      `- [${check.severity}] ${check.id} — ${check.criterion}`
      + ` (${labels.evidence}: ${check.evidenceTypes.join(', ')}; ${check.applicability})`,
    );
  }
  if (plan.stateCoverage.length) {
    lines.push('', `${labels.stateCoverage}:`);
    for (const surface of plan.stateCoverage) {
      lines.push(`- ${surface.surfaceId}: ${labels.required} ${surface.required.map((state) => state.id).join(', ') || labels.none}; ${labels.recommended} ${surface.recommended.map((state) => state.id).join(', ') || labels.none}`);
    }
  }
  lines.push('', ...plan.guidance);
  return lines.join('\n');
}

const auditResultLabels: Record<Lang, {
  title: string;
  contract: string;
  valid: string;
  invalid: string;
  coverage: string;
  reported: string;
  verified: string;
  missing: string;
  verdicts: string;
  issues: string;
  none: string;
  planHash: string;
  evidenceHash: string;
  resultHash: string;
  reporting: string;
  scope: string;
  scopeTitle: string;
  basis: Record<'planned-scope' | 'submitted-targets-only', string>;
  surfaces: string;
  states: string;
  viewports: string;
  themes: string;
  excluded: string;
  notVerified: string;
}> = {
  en: {
    title: 'Design audit result validation', contract: 'Contract', valid: 'valid', invalid: 'invalid',
    coverage: 'Coverage', reported: 'reported', verified: 'verified', missing: 'missing',
    verdicts: 'Verdicts', issues: 'Contract issues', none: 'none',
    planHash: 'Plan hash', evidenceHash: 'Evidence hash', resultHash: 'Result hash',
    reporting: 'reporting', scope: 'planned scope', scopeTitle: 'Planned scope',
    basis: { 'planned-scope': 'planned surfaces and states', 'submitted-targets-only': 'submitted targets only' },
    surfaces: 'Planned surfaces', states: 'Required states', viewports: 'Viewport ranges', themes: 'Themes',
    excluded: 'excluded', notVerified: 'not verified',
  },
  ko: {
    title: '디자인 감사 결과 검증', contract: '계약', valid: '유효', invalid: '무효',
    coverage: '범위', reported: '제출', verified: '검증', missing: '누락',
    verdicts: '판정', issues: '계약 문제', none: '없음',
    planHash: '계획 해시', evidenceHash: '증거 해시', resultHash: '결과 해시',
    reporting: '보고', scope: '계획 범위', scopeTitle: '계획 범위',
    basis: { 'planned-scope': '계획한 surface·상태 기준', 'submitted-targets-only': '제출한 대상만 기준' },
    surfaces: '계획한 surface', states: '필수 상태', viewports: 'Viewport 범위', themes: '테마',
    excluded: '제외', notVerified: '미검증',
  },
  ja: {
    title: 'デザイン監査結果の検証', contract: '契約', valid: '有効', invalid: '無効',
    coverage: '範囲', reported: '提出', verified: '検証', missing: '不足',
    verdicts: '判定', issues: '契約上の問題', none: 'なし',
    planHash: 'プランハッシュ', evidenceHash: '証拠ハッシュ', resultHash: '結果ハッシュ',
    reporting: '報告', scope: '計画範囲', scopeTitle: '計画範囲',
    basis: { 'planned-scope': '計画したsurface・状態が基準', 'submitted-targets-only': '提出した対象のみが基準' },
    surfaces: '計画したsurface', states: '必須状態', viewports: 'Viewport範囲', themes: 'テーマ',
    excluded: '除外', notVerified: '未検証',
  },
};

function renderAuditScope(result: ValidatedDesignAuditResult, labels: (typeof auditResultLabels)[Lang]): string[] {
  const scope = result.coverage.scope;
  if (scope.basis === 'submitted-targets-only' && !scope.viewports.length && !scope.themes?.length) return [];
  const lines = [`${labels.scopeTitle} (${labels.basis[scope.basis]}): ${scope.state}`];
  const list = (values: string[]): string => values.join(', ') || labels.none;
  if (scope.surfaces.planned.length) {
    lines.push(`- ${labels.surfaces}: ${labels.verified} ${list(scope.surfaces.verified)}; ${labels.excluded} ${list(scope.surfaces.excluded)}; ${labels.notVerified} ${list(scope.surfaces.notVerified)}`);
  }
  if (scope.states.required) {
    const notVerified = scope.states.items
      .filter((item) => item.status === 'not-verified')
      .map((item) => `${item.surfaceId}/${item.stateId}`);
    lines.push(`- ${labels.states}: ${labels.verified} ${scope.states.verified}/${scope.states.required}; ${labels.excluded} ${scope.states.excluded}; ${labels.notVerified} ${scope.states.notVerified}${notVerified.length ? ` (${notVerified.join(', ')})` : ''}`);
  }
  if (scope.viewports.length) {
    const entries = scope.viewports.map((item) => {
      const missing = item.ranges.filter((range) => !range.targetIds.length);
      return `${item.checkId} ${item.status}${item.status === 'partial' || item.status === 'not-verified'
        ? ` (${labels.missing} ${missing.map((range) => `${range.id} ${viewportWidthLabel(range)}`).join(', ')})` : ''}`;
    });
    lines.push(`- ${labels.viewports}: ${entries.join('; ')}`);
  }
  if (scope.themes?.length) {
    const entries = scope.themes.map((item) => {
      const missing = item.themes.filter((entry) => !entry.targetIds.length).map((entry) => entry.theme);
      return `${item.checkId} ${item.status}${item.status === 'partial' || item.status === 'not-verified' ? ` (${labels.missing} ${missing.join(', ')})` : ''}`;
    });
    lines.push(`- ${labels.themes}: ${entries.join('; ')}`);
  }
  return lines;
}

function renderAuditResultValidation(result: ValidatedDesignAuditResult, locale: Lang): string {
  const labels = auditResultLabels[locale];
  const verdicts = Object.entries(result.verdictCounts)
    .map(([verdict, count]) => `${verdict} ${count}`)
    .join(' · ');
  const lines = [
    `# ${labels.title}`,
    `${labels.contract}: ${result.valid ? labels.valid : labels.invalid}`,
    `${labels.coverage}: ${result.coverage.state} (${labels.reporting} ${result.coverage.reportingState}; ${labels.scope} ${result.coverage.scope.state}) — ${labels.reported} ${result.coverage.reportedSlots}/${result.coverage.expectedSlots}; ${labels.verified} ${result.coverage.verifiedSlots}; ${labels.missing} ${result.coverage.missingSlots}`,
    ...renderAuditScope(result, labels),
    `${labels.verdicts}: ${verdicts}`,
    `${labels.planHash}: ${result.identity.planHash}`,
    `${labels.evidenceHash}: ${result.identity.evidenceBundleHash}`,
    `${labels.resultHash}: ${result.identity.resultHash}`,
    '',
    `${labels.issues}: ${result.issues.length || labels.none}`,
  ];
  for (const entry of result.issues.slice(0, 30)) {
    const scope = [entry.targetId, entry.checkId, entry.evidenceId].filter(Boolean).join(' / ');
    lines.push(`- [${entry.severity}] ${entry.code}${scope ? ` (${scope})` : ''} — ${entry.message}`);
  }
  if (result.issues.length > 30) lines.push(`- … ${result.issues.length - 30} more`);
  lines.push('', ...result.guidance);
  return lines.join('\n');
}

const designPrincipleFallbackLabels: Record<Lang, {
  title: string;
  relevance: string;
  designQuestion: string;
  placement: string;
  apply: string;
  verify: string;
  caution: string;
  relatedUx: string;
  references: string;
  noMatches: string;
  resources: string;
}> = {
  en: {
    title: 'Design principle plan',
    relevance: 'Relevance',
    designQuestion: 'Design question',
    placement: 'Placement',
    apply: 'Apply',
    verify: 'Verify',
    caution: 'Caution',
    relatedUx: 'Related UX principles',
    references: 'Further reading',
    noMatches: 'No catalog design principles matched the supplied selectors.',
    resources: 'Resources',
  },
  ko: {
    title: '디자인 원칙 계획',
    relevance: '관련성',
    designQuestion: '설계 질문',
    placement: '배치',
    apply: '적용',
    verify: '검증',
    caution: '주의',
    relatedUx: '연결된 UX 원칙',
    references: '참고 자료',
    noMatches: '입력한 조건에 맞는 디자인 원칙이 없습니다.',
    resources: '리소스',
  },
  ja: {
    title: 'デザイン原則プラン',
    relevance: '関連性',
    designQuestion: '設計上の問い',
    placement: '配置',
    apply: '適用',
    verify: '確認',
    caution: '注意',
    relatedUx: '関連するUX原則',
    references: '参考資料',
    noMatches: '指定した条件に一致するデザイン原則はありません。',
    resources: 'リソース',
  },
};

function renderDesignPrinciplePlan(p: DesignPrinciplePlan): string {
  const labels = designPrincipleFallbackLabels[p.query.locale];
  const lines = [`# ${labels.title}`];
  for (const principle of p.principles) {
    lines.push(
      '',
      `## ${principle.name} (${principle.id})`,
      `- ${labels.relevance}: ${principle.whyRelevant.join(' · ')}`,
      `- ${labels.designQuestion}: ${principle.designQuestion}`,
      `- ${labels.placement}: ${principle.placement.join(' · ')}`,
      `- ${labels.apply}: ${principle.apply.join(' · ')}`,
      `- ${labels.verify}: ${principle.verify.join(' · ')}`,
      `- ${labels.caution}: ${principle.caution}`,
    );
    if (principle.relatedUxPrincipleIds.length) {
      lines.push(`- ${labels.relatedUx}: ${principle.relatedUxPrincipleIds.join(', ')}`);
    }
    if (principle.references.length) {
      lines.push(`- ${labels.references}: ${principle.references.map((reference) => `${reference.title} — ${reference.publisher} (${reference.url})`).join(' · ')}`);
    }
  }
  if (!p.principles.length) lines.push('', labels.noMatches);
  lines.push('', ...p.guidance.map((item) => `- ${item}`));
  return lines.join('\n');
}

const principleFallbackLabels: Record<Lang, {
  title: string;
  relevance: string;
  designQuestion: string;
  apply: string;
  verify: string;
  needsResearch: string;
  caution: string;
  evidence: string;
  noMatches: string;
  resources: string;
  evidenceKind: Record<string, string>;
  evidenceConfidence: Record<string, string>;
}> = {
  en: {
    title: 'UX principle plan',
    relevance: 'Relevance',
    designQuestion: 'Design question',
    apply: 'Apply',
    verify: 'Verify',
    needsResearch: 'Only participants or analytics can show',
    caution: 'Caution',
    evidence: 'Evidence',
    noMatches: 'No catalog principles matched the supplied selectors.',
    resources: 'Resources',
    evidenceKind: {
      empirical: 'empirical', gestalt: 'Gestalt', heuristic: 'heuristic', 'systems-maxim': 'systems maxim',
    },
    evidenceConfidence: {
      strong: 'strong', contextual: 'contextual', contested: 'contested',
    },
  },
  ko: {
    title: 'UX 원칙 계획',
    relevance: '관련성',
    designQuestion: '설계 질문',
    apply: '적용',
    verify: '검증',
    needsResearch: '참가자나 분석 데이터로만 확인',
    caution: '주의',
    evidence: '근거',
    noMatches: '입력한 조건에 맞는 카탈로그 원칙이 없습니다.',
    resources: '리소스',
    evidenceKind: {
      empirical: '실증 연구', gestalt: '게슈탈트', heuristic: '휴리스틱', 'systems-maxim': '시스템 격언',
    },
    evidenceConfidence: {
      strong: '강함', contextual: '맥락 의존', contested: '논쟁적',
    },
  },
  ja: {
    title: 'UX原則プラン',
    relevance: '関連性',
    designQuestion: '設計上の問い',
    apply: '適用',
    verify: '確認',
    needsResearch: '参加者または分析データでのみ確認',
    caution: '注意',
    evidence: 'エビデンス',
    noMatches: '指定した条件に一致するカタログ原則はありません。',
    resources: 'リソース',
    evidenceKind: {
      empirical: '実証研究', gestalt: 'ゲシュタルト', heuristic: 'ヒューリスティック', 'systems-maxim': 'システム格言',
    },
    evidenceConfidence: {
      strong: '強い', contextual: '文脈依存', contested: '議論あり',
    },
  },
};

function renderPrinciplePlan(p: UxPrinciplePlan): string {
  const labels = principleFallbackLabels[p.query.locale];
  const lines = [`# ${labels.title}`];
  for (const principle of p.principles) {
    lines.push(
      '',
      `## ${principle.name} (${principle.id})`,
      `- ${labels.relevance}: ${principle.whyRelevant.join(' · ')}`,
      `- ${labels.designQuestion}: ${principle.designQuestion}`,
      `- ${labels.apply}: ${principle.apply.join(' · ')}`,
      ...(principle.inspect.try.length ? [`- ${labels.verify}: ${principle.inspect.try.map((item) => item.text).join(' · ')}`] : []),
      ...(principle.inspect.needsResearch.length ? [`- ${labels.needsResearch}: ${principle.inspect.needsResearch.join(' · ')}`] : []),
      `- ${labels.caution}: ${principle.caution}`,
      `- ${labels.evidence}: ${labels.evidenceKind[principle.evidence.kind]} / ${labels.evidenceConfidence[principle.evidence.confidence]}`,
    );
  }
  if (!p.principles.length) lines.push('', labels.noMatches);
  lines.push('', ...p.guidance.map((item) => `- ${item}`));
  return lines.join('\n');
}

const revisionLabels: Record<Lang, { title: string; verdict: string; findings: string; none: string; words: string; limits: string }> = {
  en: { title: 'Redesign preservation', verdict: 'Verdict', findings: 'Findings', none: 'No loss was found in the inventories compared above. This static comparison does not show that every behavior was kept; see the limits below.', words: 'Visible words', limits: 'Limits' },
  ko: { title: '리디자인 보존 검사', verdict: '판정', findings: '발견 항목', none: '위에서 비교한 인벤토리에서는 손실을 찾지 못했습니다. 정적 비교이므로 모든 동작이 보존됐다는 뜻은 아닙니다. 아래 한계를 확인하세요.', words: '보이는 단어', limits: '한계' },
  ja: { title: 'リデザイン保持チェック', verdict: '判定', findings: '検出項目', none: '上で比較したインベントリでは損失は見つかりませんでした。静的な比較のため、すべての動作が保たれたことを示すものではありません。下の限界を確認してください。', words: '表示される単語', limits: '限界' },
};

function renderRevisions(r: ComparePageRevisionsResult, locale: Lang): string {
  const labels = revisionLabels[locale];
  const lines = [
    `# ${labels.title} — ${r.target.id}`,
    `${labels.verdict}: ${r.verdict} · ${labels.findings}: ${r.summary.findings} (FIX_NOW ${r.summary.fixNow}, RISK ${r.summary.risk}) · NOT_VERIFIED ${r.summary.notVerified}`,
    `${labels.words}: ${r.wordCount.before} → ${r.wordCount.after}`,
    '',
    ...r.results.map((result) => `- [${result.verdict}] ${result.checkId} — ${result.rationale}`),
  ];
  if (!r.findings.length) lines.push('', labels.none);
  for (const finding of r.findings) {
    // The fields check also reports options and form buttons; name them so their lines are not read as fields.
    const kind = finding.kind === 'option' || finding.kind === 'control' ? ` ${finding.kind}` : '';
    lines.push('', `- [${finding.verdict}] ${finding.checkId} (${finding.change}${kind}): ${finding.keys.slice(0, 10).join(', ')}${finding.keys.length > 10 ? ` (+${finding.keys.length - 10})` : ''}`, `  ${finding.fix}`);
  }
  lines.push('', `${labels.limits}:`, ...r.limits.map((limit) => `- ${limit}`), '', ...r.guidance);
  return lines.join('\n');
}

function renderDesignMd(r: DesignMdTokensResult): string {
  const lines = [`# ${r.fileName} — ${r.primaryStyleId}${r.secondaryStyleId ? ` + ${r.secondaryStyleId}` : ''} (${r.specVersion}, ${r.colorMode})`];
  if (r.warnings.length) lines.push('', '⚠ Contrast warnings:', ...r.warnings.map((w) => `- ${w}`));
  if (r.lossy.length) lines.push('', 'Not representable in DESIGN.md:', ...r.lossy.map((item) => `- ${item}`));
  if (r.omitted.length) lines.push('', 'Omitted sections:', ...r.omitted.map((item) => `- ${item.section}: ${item.reason}`));
  // The interleaved file carries its own ``` fences, so the wrapper fence is longer.
  lines.push('', `Save this as ${r.fileName}:`, '', '````markdown', r.content.trimEnd(), '````');
  return lines.join('\n');
}

function renderTokens(r: ComposeDesignTokensResult): string {
  const lines = [`# Tokens — ${r.primaryStyleId} (${r.format}, ${r.colorMode})`];
  if (r.warnings.length) lines.push('', '⚠ Contrast warnings:', ...r.warnings.map((w) => `- ${w}`));
  if (r.notes.length) lines.push('', 'Notes:', ...r.notes.map((n) => `- ${n}`));
  lines.push('', '```', tokenFileText(r), '```', '', 'How to build this look (use what the page needs):', ...r.techniques.map((line) => `- ${line}`));
  if (r.contract) {
    // Text-only clients need the current companion; a style resource links to
    // native values and cannot recover this request's edits or accepted repairs.
    const companion = {
      contract: r.contract,
      ...(r.format === 'css-variables' && r.visualContract ? { visualContract: r.visualContract } : {}),
      repairProposals: r.repairProposals,
    };
    lines.push('', `Visual contract ${r.format === 'css-variables' ? 'companion' : 'metadata'} (JSON)`,
      '```json', serializeVisualJson(companion, 0), '```');
  }
  return lines.join('\n');
}
