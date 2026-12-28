export const SERVER_NAME = 'web-stylebook';
export const SERVER_VERSION = '0.27.1';

/** The tool the on-init instructions send every new page or screen to first. */
export const ENTRY_TOOL = 'start_ui_design';
export const NEW_UI_WORKFLOW_URI = 'webstylebook://workflows/new-ui';

/** What a new page takes from this server, served by {@link NEW_UI_WORKFLOW_URI}. */
export const NEW_UI_GUIDANCE = [
  'A style is a look, not a layout: it says how things appear (color, type, surface, shape, space, motion, imagery), its moods say how a page in it can feel, and what goes where comes from the scene you write for this product. Two products in one style should come out as two different pages, and neither should resemble the style’s page on the website. Take a mood, mix two or make your own; change colors, fonts and values freely.',
  'Product must-haves hold whatever the style: a first-screen item has to be visible before scrolling.',
  'Judge the page by looking at it, at a phone and a desktop width, and fix what looks wrong or does not work. audit_copy, once, finds what a picture does not show: template lines and numbers without a source. That is the whole default check.',
  'The measured audits are for when someone asks for a review or an audit: get_design_audit_plan lists the checks, audit_page_structure, audit_rendered_craft, get_design_principle_plan and get_ux_principle_plan with phase validation bring findings, and validate_design_audit_result checks the evidence. There, missing evidence is NOT_VERIFIED, never PASS, and valid describes the contract, not visual quality.',
  'Real-world references are attributed research, not permission to copy screenshots, brand assets, copy, typefaces or visual identity. Never invent evidence, facts or numbers to fill a page. Accessibility, safety, informed consent and truthful feedback come before any style.',
] as const;

/** The full existing-UI improvement guidance, served with webstylebook://workflows/improve-ui. */
export const IMPROVEMENT_GUIDANCE = 'For an existing UI improvement request, default to implementation, verification and a before/after report. Use get_design_improvement_plan first, with context containing the actual user task and observed target conditions; its workflow is the default execution contract. Preserve an immutable before capture, then explore before deciding: run the probe at a narrow and a wide viewport and call audit_rendered_ux, walk the primary task through every area in exploration.areas, confirm each signal on the page, and record findings with a symptom, the laws get_ux_principle_plan returns for it, a priority (P0–P3) and evidence; check notAProblemWhen for each law, fix P0 and P1 first, and do not count P3 visual finish as a UX improvement. Decide with conditional design foundations and counterexamples, edit the real source using host tools, render matched after states and test affected behavior, accessibility and preservation. Call validate_design_improvement_result with the exact plan query, workflow.planHash and actual implementation/capture/check evidence. Follow nextActions for needs-work; proposals, missing evidence, mismatched conditions and regressions cannot complete an improvement. Report actual before/after artifacts, changes and reasons, verification, tradeoffs and unverified work. complete is submitted evidence coverage, not independent quality certification; no-change is never an improvement claim. A review or explanation alone is not completion unless the human explicitly requested review only. Honor explicit read-only or narrower scope. Infer a bounded scope from the task and inspect available source before asking; ask only for missing information that materially blocks execution, never for routine reapproval. Commit, push, release and deployment remain separate authorizations. Keep working behavior and product identity, and do not require a new catalog style or new-direction approval for existing-UI fixes. Record baseline strengths and compare gains against losses in grouping, visible information, continuity and reading comfort. Keep the original when benefits are unsupported; user feedback that identifies a regression reopens prior improvement claims and requires correcting the report. Familiar visual patterns are investigation cues, not automatic defects or proof of AI authorship. Source-supported concepts and authored remedies remain distinct. The host performs edits and captures; this offline MCP cannot access the project. These existing-UI instructions take precedence over the new-direction workflow below.';

/**
 * Claude Code shows at most 4,096 characters of server instructions and lists MCP tools by name only until they are
 * loaded, so the first sentence names the entry tool and the page kinds it covers; the rest lives in the workflows.
 */
export const SERVER_INSTRUCTIONS = [
  'Before writing HTML, CSS, JSX or other UI code for a new page or screen (landing, product, dashboard, docs, settings or form pages), call start_ui_design once with product context and pageRole; if tools are listed by name only, load it first.',
  'Follow what it returns and webstylebook://workflows/new-ui (recommend_design_direction for more directions). A style is a look, not a layout.',
  'search_design_references and get_design_reference give attributed examples to learn from, not copy (screenshots, brand assets, copy, typefaces).',
  'After building, look at the page at a phone and a desktop width, fix what looks wrong and run audit_copy once. Only when the user asks for a review, use get_design_audit_plan, audit_page_structure, audit_rendered_craft, get_design_principle_plan, get_ux_principle_plan and validate_design_audit_result: missing evidence is NOT_VERIFIED, and the valid field describes contract validity, not visual quality.',
  'For an existing UI, call get_design_improvement_plan and follow webstylebook://workflows/improve-ui (explore with audit_rendered_ux first) through validate_design_improvement_result.',
  'Material claims, conclusions, and recommendations match their support, and visual prominence matches information value, task relevance, and support.',
  'Audit-only requests stay read-only; commit, push, release and deploy need separate approval.',
  'UX principles are decision prompts, not universal laws; accessibility, safety, informed consent and truthful feedback come first.',
].join(' ');

export const TOOL_NAMES = [
  'start_ui_design',
  'recommend_design_direction',
  'compare_design_directions',
  'search_design_references',
  'get_design_reference',
  'get_design_principle_plan',
  'get_design_improvement_plan',
  'validate_design_improvement_result',
  'get_ux_principle_plan',
  'get_design_audit_plan',
  'validate_design_audit_result',
  'get_ui_state_plan',
  'compose_design_tokens',
  'build_style_specimen',
  'audit_page_structure',
  'audit_copy',
  'audit_rendered_craft',
  'audit_rendered_ux',
  'audit_rendered_checks',
  'compare_page_revisions',
] as const;

export const PROMPT_NAMES = [
  'build-page',
  'improve-ui',
  'design-product',
  'design-screen',
  'complete-ui-states',
  'redesign-with-style',
  'audit-design-direction',
  'review-in-fresh-context',
  'audit-design-principles',
  'audit-ux-principles',
] as const;
