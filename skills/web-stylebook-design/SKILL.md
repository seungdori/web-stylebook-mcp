---
name: web-stylebook-design
description: Build any page or screen, including dashboards, docs and settings, and improve existing web UIs with researched design judgment, real source edits, verification, and an honest report. A new page starts with start_ui_design, then the build, compose_design_tokens, a look at the page at a phone and a desktop width, and one audit_copy. Use before writing HTML, CSS or JSX for a page, screen, or component; when asked to improve, fix, polish, or redesign one; or when a UI looks generic or AI-made. Also covers explicitly requested design reviews. Works with the Web Stylebook MCP server or, without it, its offline CLI.
---

# Build or improve the UI, verify it, then report

Use **Web Stylebook** before writing or changing UI. A new page or screen starts with
`start_ui_design` ([below](#new-page-or-screen)). The default for an improvement or
fix request is **inspect → decide → implement → verify → compare/report**. The host agent edits
and runs the product with its available tools. Web Stylebook supplies knowledge and validates
submitted evidence; it cannot access the repository, edit files, inspect pixels, or run
interactions itself.

## Reach the tools

Use the `web-stylebook` MCP tools when they are connected. Otherwise run the same tools from a
shell. The results are identical, and nothing leaves the machine:

```bash
npx -y web-stylebook-mcp@latest tools                      # list the tools
npx -y web-stylebook-mcp@latest call start_ui_design --input start-args.json
npx -y web-stylebook-mcp@latest schema get_design_improvement_plan
npx -y web-stylebook-mcp@latest call get_design_improvement_plan --input plan-args.json > plan.json
npx -y web-stylebook-mcp@latest read webstylebook://workflows/improve-ui
```

Write the arguments to a JSON file and pass `--input`; inline JSON breaks in some shells, notably
Windows PowerShell. Output is JSON on stdout. Exit code 1 means the tool returned an `error`
object, which says what to fix. `--text` prints the short summary instead. Keep each plan's output
in a file, because the completion step needs its exact `query` and `workflow.planHash`. Wherever
this skill names a tool or a `webstylebook://` resource, `call` or `read` reaches the same thing.

## Follow the human's intent

- “Improve”, “fix”, “make this less awkward” and redesign requests authorize in-scope local fixes.
  Continue through implementation and verification. Do not finish with a critique, proposal, mock
  image, or a promise to implement later.
- Infer bounded coverage from the task and inspect available source before asking questions. State
  material assumptions; ask only when missing information prevents useful execution. Do not impose
  an audit-scope questionnaire or another approval round for already authorized fixes.
- Explicit **review only**, **explain only**, **no edits**, or a narrower scope wins. Use
  `get_design_audit_plan` and `validate_design_audit_result` for those reviews. Do not claim that a
  review improved the UI.
- Preserve unrelated work, factual content, working interactions and product identity. Commit,
  push, release, deployment and external messages need their own authorization.
- A screenshot alone does not prove that the host can edit or run the product. Locate available
  source/runtime first. If execution is genuinely unavailable, report the concrete blocker and
  completed work; do not invent implementation or before/after evidence.

## Default existing-UI workflow

1. **Capture before editing.** Identify the primary user task and its observed obstacle. Save an
   immutable screenshot, rendered HTML/CSS (or native semantic structure), source/build identity,
   and content/interaction inventory. Record route, viewport, resolved theme, locale, state,
   input data and clock, semantic scroll anchor, zoom, device scale and font readiness. Include
   relevant narrow/error states based on the affected task, not an unrelated exhaustive audit.
   If editing has already begun, recover the baseline in isolation from version control. Never
   repaint the after image to pretend it was the before state.
   Record working qualities in `context.constraints`: visible title distinctions, useful group
   boundaries, conversation continuity, reading-surface tone and comfortable text measure.
2. **Get an executable improvement plan.** Call `get_design_improvement_plan` with relevant
   `surface`/`concerns` or `foundationIds`/`category`, `locale`, and `context` containing the user task,
   constraints and target matrix. A call without context is useful for knowledge discovery but
   cannot finish the workflow. Save the returned `query` and `workflow.planHash`.
   The default is 6 foundations, maximum 12; inspect `coverage.omittedIds` or browse
   `webstylebook://foundations` for additional relevant knowledge. The workflow resource is
   `webstylebook://workflows/improve-ui`.
3. **Explore before deciding.** Find what blocks or slows the task yourself; the user's words name
   only part of it. Run the craft probe (`exploration.probe`; probe 2 also measures UX) on the
   rendered page at a phone width and a wide one, and pass both to `audit_rendered_ux`. Its signals
   are candidates: confirm each with the action it names before you call it a problem. Then walk the
   primary task through every area in `exploration.areas` (first view, hierarchy, navigation,
   input, states, narrow screens, keyboard, repeated use), doing what each says: submit forms empty
   and with a wrong format, throttle the network, use only the keyboard. Name what you see with a
   symptom from `exploration.symptoms` and call `get_ux_principle_plan` with those `symptoms`; read
   each law's `inspect` and drop a finding when `notAProblemWhen` holds. Record findings with
   target, area, symptom, laws, priority (P0 blocks the task to P3 visual finish) and evidence, and
   mark each area checked, not-applicable or not-checked with a reason. Fix P0 and P1 first; P3 alone
   is not a UX improvement. Laws are decision prompts: accessibility, safety, consent and truthful
   feedback come first.
4. **Decide and implement.** Connect each observed obstacle to an applicable conditional remedy,
   its counterexample, preservation constraint and observable success check. Fix task flow,
   information structure and legibility before decorative changes. Edit real source and record
   changed files plus a diff. A new style, direction preview or wholesale redesign is optional,
   not a prerequisite. Cards, centered layouts, gradients, dense rows and system fonts are
   contextual choices, not proof of AI authorship or automatic defects.
   Compare each proposed gain against losses to those working qualities. Keep the original as a
   valid alternative. Change only the relationship whose benefit is supported: do not bundle
   narrower navigation, wider prose, brighter surfaces and removed boundaries into a status fix.
5. **Verify and compare.** Render the edited UI, wait for fonts and capture fresh after artifacts
   under the recorded conditions. Compare actual screenshots and exercise affected behavior,
   keyboard/focus, accessibility, responsive layout and recovery. Run appropriate build/tests.
   For DOM UIs, use `compare_page_revisions` on saved before/after HTML/CSS, the selectors scripts
   actually query, and the product type where known. Restore unintended losses, or acknowledge an
   intended removal with its reason; validate the returned evidence/results under a separate
   `get_design_audit_plan({revisionPreservation: true})` query with `validate_design_audit_result`.
   Other UI runtimes compare the saved semantic/interaction inventory. Static preservation is
   not visual or behavioral verification. Repair or revert regressions and refresh affected evidence.
   Existing content in the DOM is insufficient if more of its distinguishing text is truncated.
   Additional visible labels are insufficient if context already identifies the object or speaker.
   Compare grouping and reading comfort as well as technical contrast and overflow.
   Repeat the observation behind each fixed finding (run the probe again for a signal) and record it
   as a check.
6. **Validate completion.** Call `validate_design_improvement_result` with the exact plan query,
   `expectedPlanHash: workflow.planHash`, and actual captures, changes, checks, outcomes and
   limitations. Read [the result contract and example](references/improvement-result.md) when
   assembling the submission. Each target needs visual, behavior, preservation and affected
   accessibility checks. Submit `findings` (each `fixed` one names its change and re-check) and
   `exploration` coverage. Record observed steps for behavior/accessibility. Follow `nextActions`
   for `needs-work`; do not silently drop targets, mark a proposal implemented, or convert missing
   evidence into a pass. A justified fully verified no-change result is honest; do not manufacture
   edits merely to produce a difference.
7. **Deliver the result.** Use the returned `reportMarkdown` as a starting point and provide
   paired before/after images or direct artifact links, what exploration found with its laws and
   what became of each finding, implemented changes and their reasons,
   observed differences, checks performed, tradeoffs and remaining unverified work. A side-by-side
   or toggle report is useful when several screens are involved. Distinguish improved, unchanged,
   regressed and not-verified outcomes. Label fixed data and local verification; never imply
   production deployment or a user-study result that did not happen. `complete` is submitted
   evidence coverage, not independent design-quality certification.
   When the user reports a regression, reopen the previous improvement claim and correct the
   report. Keep justified gains, restore rejected changes and label superseded evidence. Do not
   treat passing checks as a reason to disregard feedback or require approval after every edit.

## Use the knowledge without turning it into a template

The principle tools are for improving a page or reviewing one; a new page does not need them by default.
In a review, call them with `phase: "validation"`, to check the page and not to decide it. Use
`get_design_principle_plan` for placement, apply, verify and caution guidance rather than a fixed
recipe, and read `webstylebook://design-principles/{id}` only when selected details are needed. Use
`get_ux_principle_plan` for contextual decision prompts, not universal laws. Record the selected
visual-design principles and selected UX principles with the observed checks they produced.
Accessibility, safety, informed consent, and truthful feedback take priority. `get_ui_state_plan`
helps with affected loading, empty, error and recovery states. Sources support bounded concepts;
remedies are authored contextual guidance and examples are illustrative, not observed results.

Inspect the actual UI, not only a summary. Do not claim numerical usability gains, timing savings,
quality scores or user-research findings without corresponding measurements. A familiar pattern
can be appropriate; evaluate its contribution to this task. Reuse the existing design system where
it works. Keep Web Stylebook (MCP or CLI) as the source of design knowledge rather than caching
its catalog here.

## User-facing copy — meaning before machinery

Apply this section when the confirmed scope includes user-facing copy or the full experience:

The absence of internal jargon is not a pass. Inspect what the actual visible content means here.

- **Use the audience's language.** Translate, define, or demote internal taxonomies, workflow labels,
  implementation terms, unexplained abbreviations, and method names unless understanding them is the
  user's actual task. Expert terminology is fine for an expert audience when it helps them act.
- **Lead with meaning.** Prominent headings and summaries state the conclusion, consequence, or next
  action first. Methodology, provenance, and internal reasoning follow as supporting evidence or
  optional detail; they do not become the headline merely because the system worked hard to produce
  them.
- **Reject pseudo-precision.** Counts, scores, agreement labels, confidence badges, and status
  language need a clear method, denominator, uncertainty, and decision value. Otherwise remove the
  number or rewrite it as a qualified statement; never use it to perform certainty or authority.
- **Make every block earn attention.** Review prominent cards, statistics, navigation links,
  sections, and disclosures against the primary user task. Keep them when useful. Remove, merge, or
  demote them only when the observed context shows they are irrelevant — no content type is banned by
  default.
- **Match claims to support.** For every material claim, conclusion, or recommendation, identify what
  in the available content, evidence, or context supports it. Calibrate wording and certainty to that
  support, and make decision-relevant sources or limits visible. Qualify or remove anything that
  cannot be supported; never invent evidence, facts, or next steps to make copy sound useful.
- **Reject abstract consultancy filler.** A string can fail even when it contains no internal jargon.
  Ask what concrete information it adds here and whether the unchanged sentence would remain equally
  plausible on an unrelated product or page. Rewrite it around the information this audience needs
  to understand, decide, or act. If it cannot become specific without inventing facts, remove it.
- **Match emphasis to substance.** Match typographic and structural emphasis to information value,
  task relevance, and support. Do not turn vague, generic, redundant, or weakly supported content into
  an oversized headline, isolated card, badge, or statistic. Replace it with content that earns the
  attention, or demote it and reduce its scale.
- **Rewrite without inventing.** Preserve factual meaning, material caveats, and domain nuance. For
  findings/proposal scope, show the smallest useful before → after rewrite and why. For implementation
  scope, edit the real strings, re-check wrapping and hierarchy at target locales/viewports, and
  collect fresh evidence.

## New page or screen

In Claude Code the tool is `mcp__plugin_web-stylebook_web-stylebook__start_ui_design` from the plugin and
`mcp__web-stylebook__start_ui_design` when you add the server yourself (`mcp__<server key>__start_ui_design`
under another key). If tools are listed by name only, load it first: ToolSearch with the query
`start_ui_design` finds it under any of these names. For dashboards and charts, use it with a chart
skill.

1. `start_ui_design` with the product context and `pageRole`: the direction, its look and moods, must-haves,
   fonts, photo plan, copy brief and the next calls with their arguments. A style never says what goes where.
2. Write the scene that fills the screen when the page opens, made of this product's own things, and build
   the page from it, covering the `get_ui_state_plan` states of each surface that loads data or takes input.
3. `compose_design_tokens` once the scene stands, with its colors, to match the rest.
4. Look at the page at a phone and a desktop width and fix what looks wrong or does not work.
5. `audit_copy` once on the rendered HTML, for template lines and numbers without a source.

The other audits (`get_design_audit_plan`, `audit_page_structure`, `audit_rendered_craft`,
`audit_rendered_checks`, the principle plans and `validate_design_audit_result`) are for when the user asks
for a review; the `review-in-fresh-context` prompt runs one by someone who did not build the page.

Read [the new-direction workflow](references/new-direction.md) for the full steps, the review
and when to show candidate directions. Honor an already chosen direction and existing
authorization. Do not import that mode's composition or candidate approval steps into routine
improvements of an existing UI.
