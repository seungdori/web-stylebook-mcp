# Improvement execution and result contract

Use this when assembling the input to `validate_design_improvement_result`. The full tool schema
is authoritative. [example-result.json](example-result.json) is an **illustrative fixture** for a
mobile form and a desktop data table. Its paths and observations are not real evidence. Replace them
with actual captures, source changes and observed checks; never submit the fixture as completed work.

## Plan and execute

Call `get_design_improvement_plan` with relevant knowledge selectors and `context`:

- `userTask`: the concrete thing the person is trying to accomplish.
- `constraints`: optional product/behavior boundaries.
- `targets`: 1–12 explicit targets, each with a unique `id`, supported `surface`, `route`, and
  `conditions`. Different viewport/state/theme combinations are separate targets.
- `conditions`: `viewport: {width, height}`, resolved `theme`, `locale`, `state`, `dataKey`,
  `scrollAnchor`, `zoom`, `deviceScaleFactor`. The data key identifies fixed inputs and clock;
  the scroll anchor identifies the same semantic location even if its pixel position moves.

The returned `workflow` contains capture, decision, implementation, verification and reporting
instructions. Save its `planHash` and the returned normalized `query`; the latter is the exact
`plan` to submit later. A knowledge-only query without context cannot complete an improvement.
The host uses its own filesystem/editor/browser/build tools to execute the work. The MCP remains
stateless and read-only. No screenshots, files or repositories are fetched by these tools.

## Explore before deciding

Run the craft probe (`exploration.probe`) on the before page at a narrow and a wide viewport and pass
both measurements to `audit_rendered_ux`. Each signal is a candidate with the action that confirms it;
confirm it on the page before you record a finding, and save the result as evidence. Then walk the
primary task through each area in `exploration.areas`, name what you see with a symptom, and call
`get_ux_principle_plan` with those `symptoms` for the laws and their `inspect` guidance. Drop a
finding when the law's `notAProblemWhen` holds. After the edit, run the probe again for every fixed
signal and record that run as the finding's re-check.

## Submit observed results

```js
const planned = await callTool("get_design_improvement_plan", actualPlanInput);
// Execute the host workflow and save real, immutable evidence before continuing.
const result = await callTool("validate_design_improvement_result", {
  plan: planned.query,
  expectedPlanHash: planned.workflow.planHash,
  submission: actualObservedSubmission
});
```

`submission` has five required arrays and two that record exploration:

| Array | Required substance |
|---|---|
| `captures` | Unique `id`, `targetId`, `phase: before/after`, immutable `screenshotRef`, `sourceRef`, `conditions`, `fontsReady`. Add `structureRef` (rendered HTML/native hierarchy) and `stylesRef` when available. Before and after must be distinct artifacts. For an improvement claim, source identities must distinguish original and edited snapshots; use a diff/content hash for uncommitted changes. |
| `changes` | `id`, affected `targetIds`, known `foundationIds`, observed problem, chosen action, reason, `status: implemented/proposed/reverted`, changed `files`, and a `diffRef` for implementation. A proposed change cannot complete. Record reverted attempts so the outcome remains understandable. |
| `checks` | `id`, `targetId`, `kind`, `verdict`, actual-result `summary`, related `captureIds`, durable `evidenceRefs`; `steps` for observed behavior/accessibility checks. Every target needs `visual`, `behavior`, `preservation`, `accessibility`. Add `build` when applicable. Visual and preservation checks reference both outcome captures; other checks reference the after capture. |
| `outcomes` | One per planned target: `targetId`, `outcome: improved/unchanged/regressed/not-verified`, `beforeCaptureId`, `afterCaptureId`, every affecting `changeId`, concrete `summary` and `tradeoffs`. An improvement requires an implemented change affecting that target. |
| `limitations` | Actual limits, including unavailable environments, local/fixed-data evidence, untested browsers, absent user studies and deployment status where relevant. |
| `exploration` | One entry per area in `exploration.areas`: `checked`, `not-applicable`, or `not-checked` with a `note` that says why. |
| `findings` | What exploration found: `id`, `targetId`, `area`, `symptom`, `priority` (P0–P3), the `uxPrincipleIds` that bear on it, the `audit_rendered_ux` `signalId` it confirms (if any), what you `observed`, `evidenceRefs`, and `outcome`. `fixed` names the implemented `changeIds` and the passing `recheckIds` that repeated the observation on the after capture; `kept` and `deferred` need a `reason`. A P0 or P1 finding left deferred or not-verified keeps the run `needs-work`, and an improvement that rests only on P3 findings is refused. |

References may be absolute file paths, explicit relative paths (`./` or `../`), HTTP(S) URLs or
artifact URLs. They must refer to saved artifacts the host has actually inspected. Native UI
semantic-inventory comparisons can provide preservation evidence when HTML/CSS is inapplicable.
For a DOM UI, save `compare_page_revisions` output and its separate audit-contract validation as
preservation evidence. Do not treat those static checks as visual or interaction results.

When the request is about look and finish (type, line breaks, color, spacing, assets), run the craft
probe (`webstylebook://craft/probe.js`) on the before and the after page under the same conditions and
save both `audit_rendered_craft` results as visual evidence. Report them as measured conventions: a
value that moves into its band supports a gain, but it does not prove the page looks better, and the
user's judgement of the side-by-side comparison wins.

Checks use `pass`, `fail`, `not-verified`, `not-applicable`. Only behavior and build can be marked
not applicable, with a concrete summary and evidence (for example a truly static, noninteractive
surface). Visual comparison, preservation and affected accessibility still apply to static UI.
Failures remain blocking even when another check of the same kind passes. Missing artifacts,
unrelated captures or absent observed steps normalize unsupported pass claims to not-verified.
This also applies when the required outcome captures have mismatched conditions, unloaded fonts,
reused before/after screenshots or conflicting identities. An invalid before capture blocks visual
and preservation passes; a valid after capture may still support behavior and accessibility checks.
One screenshot reference cannot represent different routes, conditions or source snapshots.
Surfaces on the same page may share a whole-page capture when those identities agree.

`workflow.validationVersion` and result `identity.validationVersion` identify the completion rules
and participate in their hashes. Version 2 adds these capture checks and the preservation-pair
requirement. Version 3 adds the optional `checks[].method`, `changes[].claim`, and
`changes[].successCriterion` and their rules (see the reference). Version 4 adds the `explore` stage
and the optional `exploration` and `findings`; version 5 will require them. After upgrading, retrieve a fresh plan, use its `workflow.planHash`, and link both
outcome captures to preservation checks; an old plan hash is not accepted as current evidence.

## Continue, then report

- `completion.status: needs-work`: follow `nextActions`; fill missing evidence, implement pending
  fixes, repair/revert regressions and refresh the affected captures/checks. If genuinely blocked,
  report the partial result and the exact missing access or fact. Do not claim completion.
- `complete`: the submitted evidence covers the planned targets and actual implemented improvements.
  The MCP has not opened artifacts or independently judged usability or design quality.
- `no-change`: fully checked unchanged targets with no implemented/proposed changes. This is an
  honest result when no justified improvement remains, never a reason to claim that a review fixed UI.
- `valid` concerns contract consistency; it can be true while the work is incomplete.

Save or adapt `reportMarkdown`, which includes paired before/after links, changes and reasons,
observed verification, target outcomes, tradeoffs, limitations and remaining work. Present actual
images together or in a toggle viewer when useful. Do not silently replace unverified/regressed
outcomes, omit targets, invent quality scores or equate local verification with production deployment.

Record the baseline's working qualities in `plan.context.constraints`, then report both gains and
losses in the outcome summary and tradeoffs. Useful group boundaries, visible title distinctions,
conversation continuity and reading-surface tone can regress while every technical check passes.
If later feedback rejects the result, supersede the prior report and mark the affected outcomes
regressed or not-verified; repair/revert them and collect fresh evidence. A previous complete result
is not permanent proof of quality, and retaining the original can be the correct decision.
