# web-stylebook-mcp reference

[← README](../README.md) · **English** · [한국어](./reference.ko.md) · [日本語](./reference.ja.md)

Everything the [README](../README.md) leaves out: tool-by-tool examples, the result contracts, resources, prompts, the CLI and compatibility notes.

---

`web-stylebook-mcp` gives a coding agent design knowledge and a way to show its work. For an existing interface, the agent keeps what already works, picks a fix that fits the context, edits the real source, verifies the result, and shows the before/after difference. The server supplies researched design foundations and checks the evidence the agent submits; the agent itself makes the edits and takes the captures. New builds can also use the visual directions, UX principles, UI states and tokens from the curated [Web Stylebook](https://webstylebook.com) catalog.

No API key. No model call. No network. No project filesystem access. **Deterministic, read-only, fully local.**

## Without it / with it

| | Without `web-stylebook-mcp` | With `web-stylebook-mcp` |
|---|---|---|
| **Direction** | Guesses one look, commits to it | Scored candidates + reason codes + what it *rejected* and why |
| **Craft** | Principle names dropped into a doc, nothing verified | Placement guidance + an observable check per principle, cautions attached |
| **UX evidence** | "Hick's Law says…" as a conversation-ender | Evidence-labeled prompts (`strong` / `contextual` / `contested`) you can't restate as law |
| **UI states** | Happy path only; empty / error / loading bolted on later | Required / recommended / domain states up front, per surface |
| **Tokens** | Hand-picked hexes, contrast rarely checked | Role-based tokens with WCAG contrast warnings |
| **Look** | Tokens recolor the default hero + logos + 3 cards template | 48 looks with six moods each, a layout that comes from your product, and an audit that finds the template in a built page |
| **Audit** | "Looks good" from a summary | Surface-aware checks with stable ids, severity, required evidence, and explicit unverified states |
| **Result** | Findings without a changed UI | Actual implementation, matched comparison and an evidence-linked report |

## Improve an existing UI — the default workflow

An improvement request means **inspect → decide → implement → verify → compare/report**.
The host agent edits the actual UI and uses the MCP to guide its decisions and check completion.
It does not stop at a critique. Explicit review-only requests still stay read-only; a new build or
new visual direction uses the existing direction tools.

`get_design_improvement_plan` is the entry point. It supplies **31 researched foundations, 62
illustrative applications and 45 attributed sources** in English, Korean and Japanese, plus a
structured host workflow. Capture the original UI first, then record the actual task and target
conditions in `context`:

```jsonc
// → get_design_improvement_plan
{
  "surface": "data-table",
  "concerns": [
    "scanability",
    "focus",
    "consistency"
  ],
  "limit": 6,
  "locale": "en",
  "context": {
    "userTask": "Find the incident that needs attention first.",
    "targets": [
      {
        "id": "incidents-desktop",
        "surface": "data-table",
        "route": "/incidents",
        "conditions": {
          "viewport": {
            "width": 1280,
            "height": 900
          },
          "theme": "light",
          "locale": "en-US",
          "state": "populated",
          "dataKey": "incident-fixture-v1@fixed-clock",
          "scrollAnchor": "first-row",
          "zoom": 1,
          "deviceScaleFactor": 1
        }
      }
    ]
  }
}
```

Each foundation connects observations, conditional remedies, counterexamples, preservation and
observable checks. Apply the relevant rules and edit real source. Preserve product identity and
working behavior; a new style is optional. The default is 6 entries, maximum 12, with omitted matches
listed in `coverage.omittedIds`. Use `category` or explicit `foundationIds` to narrow retrieval.
Filters combine with AND, concerns within a filter with OR. Browse `webstylebook://foundations`.

Explore before deciding (the `explore` stage). The plan's `exploration` gives eight areas to walk the
primary task through (first view, hierarchy, navigation, input, states, narrow screens, keyboard,
repeated use), priorities P0–P3, the symptoms to name what you see, and up to six UX laws to look
for first, each with `inspect`: the question to ask, the checks an agent can run, the checks only
research answers, and when the law does not apply. Run the craft probe (it also measures UX) at
a narrow and a wide viewport and pass it to **`audit_rendered_ux`**: it returns candidates such as
targets under 24×24 px, decisions with many options, competing filled actions, unnamed fields and
errors that do not say how to fix, each with its symptom, laws and the action that confirms it.
`get_ux_principle_plan` with `symptoms` ranks the laws that bear on what you observed. P3 is visual
finish: worth doing, never a UX improvement on its own.

After implementation, call **`validate_design_improvement_result`** with `plan` (the exact input you
sent to `get_design_improvement_plan`), `expectedPlanHash` (the returned `workflow.planHash`), and a
`submission` of actual captures, changed files/diffs, observed checks, target outcomes and limitations,
plus what exploration found (`findings`, each with a symptom, laws, priority and outcome: `fixed` needs
an implemented change and a passing re-check) and which areas you checked (`exploration`). Findings and
exploration are optional in validation version 4 (a submission without them skips these rules) and
required from version 5:

```jsonc
// → validate_design_improvement_result
{
  "plan": { "surface": "data-table", "concerns": ["scanability", "focus", "consistency"], "context": { … } },
  "expectedPlanHash": "sha256:…",
  "submission": { "captures": […], "changes": […], "checks": […], "outcomes": […], "limitations": […], "exploration": […], "findings": […] }
}
```

It returns:

- `complete`: submitted implementation and comparison evidence covers every planned target.
- `needs-work`: follow `nextActions`; missing before images, mismatched data/fonts/viewports,
  proposals without edits, skipped targets, unsupported passes and regressions cannot complete.
- `no-change`: fully verified unchanged UI with no implemented/proposed changes; never present it
  as an improvement.
- `reportMarkdown`: paired before/after links, changes and reasons, verification, tradeoffs and
  remaining unverified work. The host can present the real screenshots in a side-by-side/toggle viewer.

Each target needs visual, behavior, preservation and affected-accessibility checks. Static markup
preservation alone is insufficient. Visual and preservation checks must reference both outcome
captures. Invalid comparison conditions or unloaded fonts prevent dependent checks from passing;
one screenshot cannot represent different routes, conditions or source snapshots. After upgrading
validation rules, retrieve a fresh plan and use its `workflow.planHash` (`validationVersion: 4`).

Three optional fields say what the evidence can claim. `checks[].method` records who observed a
check and how (`static`, `browser`, `agent-review`, `participant`, `analytics`): a behavior or
accessibility pass observed by `static` or `agent-review`, or a visual pass observed by `static`,
is `CHECK_METHOD_INSUFFICIENT` and counts as not verified. `changes[].claim` says what a change
claims (`observed-defect`, `grounded-concern`, `improvement-hypothesis`, `style-preference`): an
`improved` outcome resting only on style preferences is `STYLE_PREFERENCE_NOT_IMPROVEMENT`, and a
concern or hypothesis behind it needs `changes[].successCriterion`, what has to change under which
conditions to count as an improvement. User outcomes such as choice time or completion rate need
`participant` or `analytics` evidence; an agent's own run does not show them.
The MCP validates supplied coverage and consistency, **not**
artifact contents or design quality. The host performs edits, captures and observations; no claimed
user-study results or numerical usability gains are invented. A query without context remains valid
for knowledge discovery but cannot complete an improvement. Commit/push/release/deployment need
separate authorization.

See the [result contract and cross-UI example](../skills/web-stylebook-design/references/improvement-result.md)
and [research record](./research/design-foundations.md) (in Korean). The machine-readable workflow is
`webstylebook://workflows/improve-ui`, also advertised by `manifest.improvementWorkflow`.

## Watch it decide

> *"High-density monitoring dashboard for SREs, watched all day on call. Calm, technical. Avoid cyberpunk."*

```jsonc
// → recommend_design_direction  (input)
{
  "productDescription": "High-density monitoring dashboard for SREs, watched all day on call",
  "productType": "operational-saas",
  "tone": ["calm", "technical"],
  "density": "high",
  "usageFrequency": "daily",
  "avoid": ["cyberpunk"]
}
```

```jsonc
// ← result (trimmed)
{
  "confidence": "high",
  "candidates": [
    { "styleId": "quiet-utility",      "score": 0.87 },
    { "styleId": "runtime-signal",     "score": 0.86 },
    { "styleId": "notion-style",       "score": 0.79 },
    { "styleId": "platform-core",      "score": 0.75 },
    { "styleId": "macos-liquid-glass", "score": 0.72 }
  ],
  "ranking": {
    "winner": "quiet-utility",
    "runnerUp": "runtime-signal",
    "gap": 0.01,
    "tied": false,
    "reasonCodes": ["FARTHER_FROM_AVOIDED"],
    "explanation": "quiet-utility outranks runtime-signal by 0.01: farther from the avoided cyberpunk-glitch (runtime-signal shares dark, tech)."
  },
  "rejected": [                        // 30 in total, three shown
    { "styleId": "aurora-gradient",  "reasonCodes": ["PRODUCT_NOT_IDEAL"] },
    { "styleId": "claymorphism",     "reasonCodes": ["PRODUCT_NOT_IDEAL"] },
    { "styleId": "cyberpunk-glitch", "reasonCodes": ["EXPLICITLY_AVOIDED"] }
  ],
  "pairings": [
    { "styleId": "notion-style",       "pairWith": "quiet-utility", "role": ["forms", "navigation", "repetitive surfaces"] },
    { "styleId": "macos-liquid-glass", "pairWith": "quiet-utility", "role": ["forms", "navigation", "repetitive surfaces"] }
  ],
  "guidance": "Treat candidates as scored evidence; choose using product context. candidates[0] is the strongest match, not a mandate."
}
```

Notice what it does: the candidates get separate scores (0.87, 0.86, 0.79), and `ranking` says why #1 beat #2 — here by one cent, because `runtime-signal` shares dark and tech traits with the avoided `cyberpunk-glitch`. A lead that small is still reported as a lead, and the agent weighs it against the product context. When the top two really do score alike, `ranking.tied` says so instead of inventing a winner. Tied styles with little motion, low upkeep, a quiet tone and a light mode come first, in an order that depends on the brief, so the same brief always gets the same answer; `guidance` names the inputs that would separate them. Rejected styles come with reason codes, and pairings are suggestions rather than a mandate. The server provides evidence; the agent decides.

Tell it what the page does with `pageRole` (for example `marketing-landing`, `dashboard`, `settings`, `docs`, `product-detail`). A landing page for an `operational-saas` product is read once by a buyer, so without a stated `density` or `usageFrequency` the page role sets them instead of the product type, and the product fit also counts the job the page does (`campaign` for a landing page). When `pageRole` is omitted, it is inferred from page names in the description, such as "landing page", "랜딩 페이지" or "ランディングページ". A business's own site ("Dental clinic website") reads as `marketing-landing`, but without a `productType` it is not judged as a campaign.

Write `constraints` in English, Korean or Japanese, one requirement per item: "dark mode, no gradients" as one item is not ranked, because the server cannot tell what the part it does not know says about dark mode. A color mode ("dark mode required", "다크 모드 필수", "ダークモード対応") lowers the styles that have neither a mood nor a website version that light or dark, without rejecting them. Nearly every style has both. Reduced motion and high contrast reject the styles that cannot meet them; keyboard-first and no decoration lower the score. Every other constraint, or part of one, is listed in `resolvedContext.missingInformation`, for the agent to apply while building, except one that only says something is optional. A color mode in `productDescription` counts when the text clearly asks for it ("with a dark theme", "dark mode required"); otherwise `missingInformation` says that it was not used.

Then turn the chosen direction into real tokens:

```jsonc
// → compose_design_tokens({ primaryStyleId: "quiet-utility", format: "css-variables" })
// 0 WCAG contrast warnings
:root {
  --color-canvas: #edf0dc;
  --color-text:   #1f2c20;
  --color-accent: #a12a1e;
  --color-border: #c0c5b3;
  /* … role-based color, type, spacing, radius, motion, density */
}
```

Two calls, and the agent chose a direction, saw what was rejected and why, and got tokens that pass WCAG, without generating a line of code.

The contrast checks are computed from the token values, not measured on a rendered page. `accentOverride` takes 3-, 6-, or 8-digit hex with or without `#` and returns it with `#`. A translucent 8-digit accent keeps its alpha, and the warnings say that it needs a contrast review on the rendered page. Confirm final contrast where the page renders.

## A look, not a layout

A style says how things appear, never what goes where. Every candidate from `recommend_design_direction` carries `look`: the style in one line, the names of its moods, and the resource that holds the rest. `webstylebook://styles/{id}` has the full look: color, type, surface, shape, space, motion, imagery, and the CSS techniques that build it. A style has no list of things to avoid: what does not suit a page shows when you look at it. Every style also has `moods`: six feelings it can have, each with its materials, light, pictures, two scenes and a few colors. A scene is one thing you could see when the page opens, such as one huge word repeated until it turns into a pattern. `start_ui_design` puts a mood and a scene picked for the brief first, so that different products do not all start from the same one. The agent takes a mood, mixes two or makes its own, writes the scene for this product and builds it first. It then passes the mood to `compose_design_tokens` as `mood`, with the colors of the draft in `overrides.colors`; the tool matches the rest. `mood: "original"` returns the website's colors. The website shows each style on one example page; the server does not describe that page's opening, section order or scroll effects, so three products in one style do not come out as the same page.

The layout comes from the scene. On a screen people work in or a page people read, the work or the text is the scene, and the mood lives in its colors, type, lines and states (`layout.rule` in `start_ui_design`). `compose_design_tokens` returns the CSS techniques next to the tokens (`techniques`), and `DESIGN.md` holds the whole look.

After building, look at the page at a phone and a desktop width, fix what looks wrong, and run `audit_copy` once. That is the whole check for a new page. The audits below are for when you ask for a review.

For a review, pass the page's HTML and CSS to `audit_page_structure`. This is its real output for a page an agent built from the default SaaS template ([`generic-saas-tailwind.html`](https://github.com/seungdori/web-stylebook-mcp/blob/master/tests/fixtures/page-structure/generic-saas-tailwind.html)):

```jsonc
// → audit_page_structure({ html, styleId: "quiet-utility" })
// ← structure audit (trimmed)
{
  "summary": {"clean": false, "findings": 7, "major": 6, "minor": 1, "notVerified": 0, "checked": 9, "claims": {"shape-observation": 7, "required-element": 0}},
  "findings": [
    {
      "patternId": "logo-strip",
      "name": "Logo strip",
      "claim": "shape-observation",
      "severity": "major",
      "locations": ["section#customers > div.mx-auto"],
      "observed": {"logos": 5, "marquee": false, "muted": true},
      "fix": "Change it only if it gets in the way of the task. Remove it unless you have permission and a reason to name real customers; show proof a visitor can inspect instead (a real result, artifact, or named case)."
    },
    {
      "patternId": "generic-saas-skeleton",
      "claim": "shape-observation",
      "observed": {"sections": "opening → proof → features → testimonials → cta", "templateSections": 5},
      "fix": "Change it only if it gets in the way of the task. Order the page by what this product's visitor asks next, and drop template sections that have no product-specific content."
    }
    // 5 more: centered-stack-hero, trusted-by-band, icon-feature-grid, testimonial-carousel, closing-cta-banner
  ]
}
```

Each finding names where the pattern is, what was observed, and what to do about it (`fix`). The audit does not hand out a replacement layout: what belongs there depends on the product. Fix what gets in the way, run the audit again, then add `"structure"` to `get_design_audit_plan.includeGroups` and pass the returned `evidence` and `results` to `validate_design_audit_result`. Audit each viewport with its own `targetId`: the evidence ids include it, so the runs validate together. The checks are deterministic heuristics over the submitted HTML and CSS, not a browser render, so `clean` means every check ran and found none of these patterns, not that the design passed. The looks are written in English; pattern names and instructions follow `locale`.

Every finding and check carries a `claim`, and `summary.claims` counts findings per claim, because a shape is not by itself a task defect:

| `claim` | When | Result when found |
|---|---|---|
| `shape-observation` | a generic page pattern, with or without `styleId` | NOT_VERIFIED with `cant-tell` evidence: the shape is there, but whether it gets in the way of the task is not checked. Judge it against the task (three cards that lead to different tasks are fine), then submit PASS, RISK, or FIX_NOW with `manual` evidence. A shape that is not there is NOT_APPLICABLE |
| `required-element` | a must-have for `productType` | FIX_NOW when missing; see below for one that is off the first screen |

`severity` is the severity once the claim is confirmed. For a `stock-photo-hero`, judge whether the photo shows the product's own place, material or use; the finding says whether the page names the photo's stock site ("Photo by … on Unsplash", or a link to the site). Placeholder services are never credited.

### Must-haves a style can't remove

A direction must not cost the page its function. In an earlier showcase run ([#7](https://github.com/seungdori/web-stylebook-mcp/issues/7)), the luxury skincare page built with the MCP kept a single buy button above the fold, while the control page showed sizes, a per-night price, add to bag, and delivery and guarantee details. So `recommend_design_direction` also returns `mustHaves`: the elements the resolved product type requires and the zone each one must sit in. A style restyles them but never removes them or moves them out of their zone, and they come before any taste for a sparse opening: every first-screen item has to be visible before scrolling.

| Product type | Page | First screen | Anywhere on the page |
|---|---|---|---|
| `operational-saas` | main dashboard | Current status (`current-status`), What changed (`recent-changes`) | — |
| `developer-tool` | product landing page | Code sample (`code-sample`), Documentation link (`docs-link`) | — |
| `documentation` | docs home | Search (`search`), Quickstart (`quickstart`) | — |
| `data-analytics` | analytics dashboard | Current status (`current-status`), What changed (`recent-changes`), Time range (`time-range`) | — |
| `security-console` | security overview | Current status (`current-status`), What changed (`recent-changes`) | — |
| `finance-admin` | finance overview | Current status (`current-status`), What changed (`recent-changes`) | — |
| `healthcare-portal` | portal home | Primary action (`primary-cta`) | Contact (`contact`), Privacy notice (`privacy-notice`) |
| `commerce` | product detail page | Price (`price`), Variant choice (`variant-choice`), Add to cart (`add-to-cart`), Delivery and guarantee details (`purchase-assurance`) | — |
| `ai-chat` | chat screen | Message input (`composer`) | AI limits note (`ai-limits`) |
| `content-editorial` | article page | Author (`author`), Publication date (`publish-date`) | — |
| `knowledge-base` | help center home | Search (`search`) | Topic index (`topic-index`) |
| `portfolio` | portfolio home | — | Work samples (`work-samples`), Contact (`contact`) |
| `campaign` | landing page | Primary action (`primary-cta`) | Proof (`proof`) |
| `consumer-app` | app landing page | Primary action (`primary-cta`) | Proof (`proof`) |

The first screen is everything up to the end of the opening section (the section that holds the page's `h1`), plus up to two following sections while each section so far is short (≤ 40 words, no image, video, table, or large SVG, and not sized to fill the viewport). The site header counts; the footer does not. A brief whose product type is neither given nor inferred resolves to `other`, which has no list, and the result says so instead of inventing one. Every criterion is in `webstylebook://structure/must-haves`.

A missing must-have is FIX_NOW. One found only below the first screen is RISK, because the first screen is estimated from markup, not measured: move it up, or cite a browser capture at that viewport that shows it before the first scroll. The exception is information people need before they act: when add to cart is on the first screen and the price, variant choice, or delivery and guarantee details are not, people can buy before they see them, so those stay FIX_NOW.

Some lists ask for something a page does not need. Pass `mustHaveConditions` with one of these named conditions and the observed fact as `reason` (12-500 characters) to both `audit_page_structure` and `get_design_audit_plan`. The must-haves it names become optional: present still passes, absent is NOT_APPLICABLE. Free text cannot set a must-have aside.

| Condition | Product type | Sets aside | When |
|---|---|---|---|
| `single-variant` | `commerce` | `variant-choice` | The product is sold in one variant |
| `no-code-interface` | `developer-tool` | `code-sample` | The tool is used through its interface; show the real interface instead |
| `docs-article` | `documentation` | `quickstart` | The page is one article, not the docs home |
| `not-time-series` | `data-analytics` | `recent-changes`, `time-range` | The view compares distributions or groups at one point |

Pass the same `productType` to `audit_page_structure`, and it reports which must-haves the built page is missing. This is its real output for the showcase failure, rebuilt as a fixture ([`commerce-buy-button-only.html`](https://github.com/seungdori/web-stylebook-mcp/blob/master/tests/fixtures/must-haves/commerce-buy-button-only.html)):

```jsonc
// → audit_page_structure({ html, styleId: "midnight-noir", productType: "commerce" })
// ← must-have audit (trimmed)
{
  "mustHaves": {
    "productType": "commerce",
    "page": "product detail page",
    "missing": [],
    "misplaced": ["price", "variant-choice", "purchase-assurance"],
    "items": [
      { "id": "price", "checkId": "structure-must-have-price", "zone": "first-screen", "status": "misplaced", "count": 1,
        "locations": ["section#buy > div > p.price:nth-of-type(1)"] },
      { "id": "add-to-cart", "checkId": "structure-must-have-add-to-cart", "zone": "first-screen", "status": "present", "count": 1,
        "locations": ["body > main > section.masthead:nth-of-type(1) > div > a.button"] }
      // 2 more: variant-choice and purchase-assurance, both misplaced
    ]
  },
  "findings": [
    {
      "patternId": "must-have/price",
      "scope": "must-have",
      "severity": "major",
      "observed": { "status": "misplaced", "zone": "first-screen", "found": 1, "inZone": 0 },
      "fix": "Move it onto the first screen; the audit found it only further down the page, while Add to cart is on the first screen, so people can act before they see it. Show the price with its currency next to the product name; when sizes differ in price, show the price of the selected size."
    }
    // 2 more: must-have/variant-choice, must-have/purchase-assurance
  ]
}
```

Each must-have is `present`, `missing`, `misplaced` (on the page, but not on the first screen), or `not-verified` (the stylesheets exceeded the selector budget, parsing stopped before the end of the page, or the page has no section to place the first screen in). Each one is also a `structure-must-have-<id>` check: pass `productType` with the `structure` group to `get_design_audit_plan`, and the audit's evidence and results validate as they are. Detection reads markup, ARIA roles, and visible text in English, Korean, and Japanese. Anything hidden (`hidden`, `display: none`, a visually hidden `sr-only` box, or `aria-hidden="true"`) does not count. Native controls are found reliably: a `select` or radio group for variants, an `input type="search"` for search, a `time` element for dates.

## Craft on the rendered page

Usability checks catch what breaks. Craft is what makes a page look finished and well matched. Seven
techniques, each with checks measured in the browser:

| Technique | What `audit_rendered_craft` measures |
|---|---|
| Type pairing and script harmony | Faces per role, two faces of the same kind, a default system face on a brand or editorial page, synthesized bold, Hangul or kana height and stem against Latin |
| Tracking and leading by size | Tracking and line height per size band and script, and lines that touch |
| Few sizes, clear steps | Number of sizes and steps, near-identical heading sizes, main heading against body |
| Line breaks | Korean mid-word breaks, a short paragraph ending on one word, a heading whose last line is under 30% of its longest line or one short word (and whether it lacks `text-wrap: balance`, `word-break: keep-all` on Korean, or `<wbr>`/`word-break: auto-phrase` on Japanese and Chinese), sideways scroll |
| Color restraint and spacing rhythm | Accent hues and chromatic area (status colors apart), spacing values and their grid |
| Consistent assets | Icon styles, strokes and sizes; image treatments; figure fonts and hues; decorations to compare hidden and shown |
| Calibrate against references | The same values on two or three reference pages, and the differences to decide |

Run the probe in the rendered page after fonts load, at a phone width and a wide one. Scroll to the
end and back first so content revealed on scroll shows; text the probe cannot see is reported as
`hiddenChars`, and a page measured with too little text gets `NOT_VERIFIED` instead of a pass:

```bash
npx -y web-stylebook-mcp read webstylebook://craft/probe.js > craft-probe.js
```

```js
const measurement = await page.evaluate(readFileSync('craft-probe.js', 'utf8')); // Playwright
```

`webstylebook://craft/probe-playwright.js` is the same probe as a Playwright function
`async (page) => ...`, for tools that run Playwright code from a file. Pass the results in
`measurements` (two per call) with `pageRole` and `locale`, and set `targetId` to match your audit
targets. Results of the same probe on reference pages go in `reference`.

The tool returns findings per viewport, `fixes`, and evidence and results for the opt-in `craft`
group of `get_design_audit_plan`, in the requested language. Findings are shortened when needed to
keep the result under 16 KiB, and `limits` says so. Every result repeats its `targetId`, so the budget holds for
ids of 64 characters or fewer; a longer id (a URL, say) can push the result past it. `webstylebook://craft/guide/{locale}` lists the techniques, checks,
bands and steps. The bands are authored starting values, calibrated on pages with planted defects and on
eleven well-made sites ([calibration](./research/craft-calibration.md)). A PASS means a measured value sits
inside its band, not that the page is beautiful. `craft-decoration-purpose` and `craft-reference-match`
need your captures and judgement. `get_design_principle_plan` names the craft techniques that refine
the principles it selects, and `get_design_improvement_plan` returns them with `category: "craft"`.

## Rendered checks, states and specimens

Probe 3 adds three measurements to the craft probe: how far the page scrolls sideways and which elements stick
out, the contrast of visible text over its CSS background, and what changed on each control when the probe gave it
focus. Run it at one width in each band of `no-horizontal-scroll` (≤390px, 391–1439px, ≥1440px) and pass up to
three results to **`audit_rendered_checks`** with your own screenshots:

| `shows` | Capture | Settles |
|---|---|---|
| `page` | each measured viewport as rendered | `no-horizontal-scroll` |
| `focus` | the screen after pressing Tab | `keyboard-focus-is-visible` |
| `hover` | a button under the pointer, with `selector` and `changed` | `interaction-hover-feedback` (opt-in; a phone width is not applicable) |

Contrast uses WCAG AA on the unrounded ratio (4.5:1, 3:1 for text of 24px or 18.66px bold) and needs no
screenshot. Text over an image, a gradient, an overlay or a filter is counted as unknown, and the check stays
`NOT_VERIFIED` until you judge it on a screenshot. Focus that matches `:focus-visible` but changes nothing is a
failure; a control that did not match after a script focus is undecided, and the screenshot after Tab settles it.
The same finding at another width points to the first one, and the text lists each fix once.

Probe 4 also records the theme of the render: whether the browser was asked for `prefers-color-scheme: dark` or
`forced-colors: active`, the root's `color-scheme`, and how much of the painted area is dark. For the opt-in
`themes` group, render the page again in its dark theme (Playwright `page.emulateMedia({ colorScheme: 'dark' })`,
or the page's own theme switch) and with `forced-colors: active`, and measure each render. Ask the `theme-*` checks
in a call of their own, with up to five measurements: the light renders of your other calls and the dark and
forced-colors ones, so that every target gets a theme result. `theme-dark-text-contrast` and
`theme-dark-color-scheme` are judged on the dark render, and `theme-forced-colors-focus` on the forced-colors render
after pressing Tab; on the other renders they are `NOT_APPLICABLE`. A page that stays light under the dark
preference has no dark theme to judge. The default checks of the dark and forced-colors renders take a call without
`theme-*` checks, and their fixes are for that theme. Forced colors replace the page's colors, so
`body-text-meets-contrast` stays `NOT_VERIFIED` on that render. Each target carries its `theme`: submit it with the
target, and submit the evidence and results of every call together; those of the theme call have ids that start
with `themes:`. `scripts/craft-measure.mjs --media prefers-color-scheme=dark` (or `--media forced-colors=active`)
measures a page the same way.

`audit_page_structure` with `includeGroups: ["interaction-states"]` reads the state rules of the CSS and Tailwind
classes you pass in. It reports a focus outline removed with no other focus style (`:focus:not(:focus-visible)`
removes it only for the pointer), styled buttons and button-like links with no hover rule, and styled disabled
controls with no `:disabled` or `[aria-disabled]` rule. A page that links stylesheets you did not pass gets
`NOT_VERIFIED`, not a pass.

**`build_style_specimen`** returns one HTML sheet of a style in one of its moods. Open it in your browser, wait for
`document.fonts.ready`, capture it at 390×844 and 1440×900, and call the tool again with `captures`. Each capture
comes back as `ok`, `stale` (another `specimenHash`), `fonts-loading`, `unplanned` or `duplicate`. Once both widths
are `ok`, `reference` lists the artifacts to cite in the `expected` field of the `style-direction-is-visible`
screenshot evidence. The server never opens a browser; the sheet loads the style's web fonts in yours.

## What an agent builds with it

A different brief — *"a marketing landing page for **Throughline**, a B2B SaaS that turns scattered customer feedback (support tickets, sales calls, app reviews, Slack) into one prioritized roadmap."* No layout, no hero, no styling was specified. Following the companion skill, the agent composed the opening **from the product's core idea** instead of reaching for a stock hero: the right half is a bespoke diagram of the product's actual mechanic — feedback sources converging into an auto-ranked roadmap — not a decorative card you could paste onto any other site.

<div align="center">
<img src="https://raw.githubusercontent.com/seungdori/web-stylebook-mcp/master/docs/example-throughline-hero.png" alt="A landing-page hero an AI agent composed using web-stylebook-mcp — a bespoke feedback-to-roadmap visualization rather than a generic hero" width="840">
</div>

<div align="center"><sub>Composed by an AI agent following the companion skill — the prompt described the product and stack, nothing about the layout.</sub></div>

## How it works

```mermaid
flowchart LR
    A[Existing UI + user task] --> B[Host captures before]
    B --> C[get_design_improvement_plan]
    C --> X[Host explores: probe, audit_rendered_ux, walkthrough]
    X --> D[Host edits and verifies]
    D --> E[validate_design_improvement_result]
    E -->|needs-work| D
    E -->|complete / no-change| F[Before/after report]
```

That is the flow for an existing UI: the validator checks the submitted evidence without opening the referenced artifacts or judging visual quality. For a new build, the agent describes the product, the server scores its curated catalog and returns structured evidence, and after building, the agent passes the page markup to the structure audit, which never reads files on its own. No code is generated and nothing leaves your machine.

## Install

Requires **Node ≥ 20** (the `skills` installer needs Node ≥ 22.20).

**Skill, for any agent with skills** (Claude Code, Codex, Cursor and others). Without an MCP
connection the skill runs the same tools through the [CLI](#cli):

```bash
npx skills add seungdori/web-stylebook-mcp
```

**Claude Code plugin** (the skill plus this MCP server, Claude Code 2.1.275 or later):

```text
/plugin install web-stylebook --marketplace seungdori/web-stylebook-mcp
```

**MCP server only**, per client:

<details open>
<summary><b>Codex CLI · IDE extension</b></summary>

Use the Codex CLI:

```bash
codex mcp add web-stylebook -- npx -y web-stylebook-mcp@latest
```

Or add it to `~/.codex/config.toml`. You can also use a project-scoped
`.codex/config.toml` in a trusted repository:

```toml
[mcp_servers.web-stylebook]
command = "npx"
args = ["-y", "web-stylebook-mcp@latest"]
```

Restart Codex or open a new session after editing config. In the Codex TUI, run `/mcp`
to confirm the server is active.

</details>

<details>
<summary><b>Claude Code</b></summary>

```bash
claude mcp add web-stylebook -- npx -y web-stylebook-mcp@latest
```

</details>

<details>
<summary><b>Cursor · Windsurf · generic MCP client</b></summary>

In Cursor, open the [Add to Cursor](https://cursor.com/install-mcp?name=web-stylebook&config=eyJjb21tYW5kIjoibnB4IiwiYXJncyI6WyIteSIsIndlYi1zdHlsZWJvb2stbWNwQGxhdGVzdCJdfQ==)
link. It opens Cursor's install deeplink:

```text
cursor://anysphere.cursor-deeplink/mcp/install?name=web-stylebook&config=eyJjb21tYW5kIjoibnB4IiwiYXJncyI6WyIteSIsIndlYi1zdHlsZWJvb2stbWNwQGxhdGVzdCJdfQ==
```

To set it up by hand, add the block below to `.cursor/mcp.json` in your project, or to
`~/.cursor/mcp.json` for every project. Other clients take the same block in their MCP config:

```json
{
  "mcpServers": {
    "web-stylebook": {
      "command": "npx",
      "args": ["-y", "web-stylebook-mcp@latest"]
    }
  }
}
```

</details>

<details>
<summary><b>Claude Desktop</b></summary>

Add the same block to your `claude_desktop_config.json`, then restart:

- **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "web-stylebook": {
      "command": "npx",
      "args": ["-y", "web-stylebook-mcp@latest"]
    }
  }
}
```

</details>

## Companion skill

The skill in [`skills/web-stylebook-design/`](../skills/web-stylebook-design/SKILL.md) tells the agent
when to call which tool and how to use the results (compose, don't recolor; offer several
candidates; earn trust, don't fake it; land on reusable components). [Install](#install) covers
`npx skills add` and the Claude Code plugin. The skill also ships in the npm package under
`skills/`.

If your agent has no skill support, copy [`skills/AGENTS.md`](../skills/AGENTS.md) (Codex) or
[`skills/CLAUDE.md`](../skills/CLAUDE.md) (Claude Code and other rules files) into your project's
rules file. Both start the new-page flow with `start_ui_design`. Claude Code shows MCP tools by name
only until it loads them, so the first line of `skills/CLAUDE.md` names the tool under both names:
`mcp__web-stylebook__start_ui_design` when you add the server with `claude mcp add`, and
`mcp__plugin_web-stylebook_web-stylebook__start_ui_design` from the plugin. The block also tells the agent to
load it with a ToolSearch keyword query for `start_ui_design`, which finds either name.

In Cursor, add this rule as `.cursor/rules/web-stylebook.mdc`. With `alwaysApply: true`, Cursor
includes it in every chat and ignores `globs`, so the rule has none:

```markdown
---
description: Call Web Stylebook before writing UI code
alwaysApply: true
---

Before writing HTML, CSS, JSX or other UI code for a new page or screen, call `start_ui_design`
(web-stylebook MCP server) once with the product context and `pageRole`. If tools are listed by
name only, load it first. For dashboards and charts, use it with your chart skill. Call
`compose_design_tokens` when you write CSS or a theme. After building, look at the page at a phone and
a desktop width, fix what looks wrong and run `audit_copy` once. Run the other audits only when I ask
for a review.
```

## Tools

| Tool | What you get | The honest part |
|------|--------------|-----------------|
| **`get_design_improvement_plan`** | Selected foundations plus the capture → decide → implement → verify → report workflow, target context and workflow hash | The host edits the actual UI; context-free calls are discovery only |
| **`validate_design_improvement_result`** | Completion state, missing-work actions, normalized outcomes and a before/after report from actual change/capture/check references | Checks submitted evidence coverage and consistency, not artifact contents or independently measured design quality |
| **`start_ui_design`** | The first call for a new page: the top three directions, the chosen style's look and moods, a line on where the layout comes from, the page's must-haves, the authored fonts and up to two pairings with loading code, a photo plan, a copy brief and the next calls with their arguments, in at most 16 KiB | It plans photos and copy; it searches and writes nothing, and the direction is still evidence, not a verdict |
| **`recommend_design_direction`** | Scored style candidates with reason codes, a `ranking` that says why #1 beat #2 (or reports a tie), **rejected** styles with *why*, secondary pairings, confidence, each candidate's `look`, and the product type's `mustHaves` with the zone each must sit in | The model makes the final pick — this is the evidence provider |
| **`compare_design_directions`** | 2–4 directions compared across product-fit, repeated-use, density, trust, distinctiveness, accessibility-risk, motion, maintenance | No single winner is declared |
| **`search_design_references`** | Bounded search across real-world references by text, category, and tags, with concise localized observations | Returns attributed research summaries, not copied screenshots or brand assets |
| **`get_design_reference`** | One complete localized reference with palette/layout/interaction/motion observations, normalized tokens, source revision, attribution, and rights notice | Original-site copy, typefaces, screenshots, and visual identity remain with their owners |
| **`get_design_principle_plan`** | A focused placement, application, and verification plan selected by visual concerns, surface, phase, or principle ids — with source references where available | Craft prompts are testable guidance, not empirical laws or a fixed recipe |
| **`get_ux_principle_plan`** | A focused apply-and-verify plan selected by observed symptoms, outcomes, surface, phase, or principle ids — with questions, cautions, confidence, references, and `inspect` (how to look for each law on a real page) | Principles are contextual prompts, not universal laws or a substitute for research |
| **`get_ui_state_plan`** | Required / recommended / domain UI states for a surface (data-table, form, checkout, chat, developer-console) — triggers, must-show, must-not, a11y, motion | Covers the states agents forget: empty, error, loading, edge |
| **`compose_design_tokens`** | Role-based tokens as `json` / `css-variables` / `tailwind` / `typescript` with the CSS techniques that build the look, or a whole `DESIGN.md` file (`design-md`); opt into the shared visual contract to preserve authored style values and editor changes | Contract mode uses authored color modes and applies only explicitly accepted contrast repairs |
| **`build_style_specimen`** | One self-contained HTML sheet of a style in one of its moods: the eight type roles, thirteen colors, controls and a surface, from the same CSS variables `compose_design_tokens` returns, with a `specimenHash`; your captures at 390×844 and 1440×900 come back as a reference to cite | The server never renders or screenshots; the sheet shows a look, not a layout to copy |
| **`get_design_audit_plan`** | Localized, surface-aware checks with stable ids, severity, applicability, required evidence, remediation, user-facing content checks, selected principle checks, and UI-state coverage | The tool plans the audit but never pretends it inspected your project; missing evidence is `NOT_VERIFIED`, not `PASS` |
| **`validate_design_audit_result`** | Contract validation for the plan query, target matrix, durable evidence references, and one verdict per check/target, with normalized verdicts and stable hashes | It verifies coverage and evidence consistency, not visual quality; `valid: true` is never an overall design pass |
| **`audit_copy`** | Template lines and unsourced claims in the visible text of a page (or plain copy), each with its selector or line, the matched text and the fix; with `productType`, the voice's register and sentence length; evidence and results for the `copy` group, in at most 16 KiB | Pattern matching, not a reading: a template line is an observation until you judge it, and a clean result does not mean the copy is good |
| **`audit_rendered_craft`** | Type pairing, tracking and leading by size, size steps, line breaks, color restraint, spacing, icons, images and figures measured on the rendered page by the craft probe: findings per viewport, fixes, differences from reference pages, and evidence and results for the `craft` group, in at most 16 KiB | The host runs the probe and the server judges its JSON; a PASS means a value sits inside its band, not that the page is beautiful |
| **`audit_rendered_checks`** | `no-horizontal-scroll`, `body-text-meets-contrast` and `keyboard-focus-is-visible` answered from up to three probe 3 measurements (one per breakpoint band) and your own screenshots, the opt-in `interaction-hover-feedback` from the controls you pointed at, and the opt-in `theme-*` checks, in a call of their own with up to five measurements, from probe 4 measurements of a dark and a forced-colors render; evidence and results for `validate_design_audit_result` and the bands still missing, in at most 20 KiB | Contrast comes from CSS colors, so text over an image, a gradient or an overlay stays unknown; focus is given by `element.focus()`, and a verdict the plan asks a screenshot for stays `NOT_VERIFIED` without one |
| **`audit_rendered_ux`** | UX-law candidates measured on the rendered page by the craft probe (probe 2 or later): targets under 24×24 px without clear space (WCAG 2.5.8), decisions with many options, competing filled actions in the first view, unnamed or placeholder-only fields, long ungrouped forms, text fields for email, phone or URL, missing autocomplete, and untied or generic errors — each with its symptom, laws, a priority hint and the action that confirms it | Candidates, not verdicts: the agent confirms each on the page; states after submit, keyboard and timing need the walkthrough |
| **`audit_page_structure`** | Generic page patterns found in the HTML and CSS you pass in, each with its location, observed values and fix; with `productType`, the must-haves the page is missing or keeps off the first screen; plus evidence and results for the `structure` audit group; with `includeGroups: ["interaction-states"]`, the `:hover`, `:focus-visible` and `:disabled` rules of its controls | Declared-style heuristics, not a browser; a clean result is not a design pass |
| **`compare_page_revisions`** | Before/after comparison of a redesign: which links, form fields and labels, field options, form buttons, handlers, test hooks, script selectors, headings, figures, landmarks, visible words, and product must-haves it kept, reworded, or dropped, with `acknowledged` for intended removals; plus evidence and results for a `revisionPreservation` audit plan | Static markup, not a browser; it does not run your scripts or record screenshots |

**Catalog:** 520 real-world design references · 48 styles · 37 interface design principles · 29 UX principles · 51 structured audit checks · 37 components · 5 surfaces · 57 UI-state recipes · 29 motion profiles · 14 product archetypes.

**Looks and page audit:** 48 looks · 288 moods · 9 generic page patterns · 21 must-haves across 14 product types.

The reference library is an adapted, high-completeness subset of [OpenDesign](https://opendesign.cc), whose structured specifications are licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Web Stylebook excludes upstream screenshots and brand assets. Original sites, brands, copy, typefaces, and visual identities remain the property of their respective owners; inspect each detail's attribution and rights notice before use.

## Preserve the website's visual specification

Opt into the shared contract when the selected style or web-editor adjustments must survive token generation:

```json
{
  "primaryStyleId": "brutalist-grid",
  "format": "css-variables",
  "contract": { "schema": "webstylebook.visual.v1" },
  "locale": "ko",
  "overrides": {
    "colors": { "text": "#111111" },
    "typography": { "body": { "lineHeight": 1.75 } }
  }
}
```

Read `webstylebook://manifest` for `visualContract.contractSchema` and the bundled library's `visualContract.contentHash`. Read `webstylebook://styles/brutalist-grid` for the selected native contract and its `visualContract.revision`. Pass those values as `contract.schema`, `contract.contentHash`, and `contract.revision` to pin the source; a mismatch returns `INVALID_INPUT`. `colorMode` picks a mood that is light or dark: without `mood`, the first one on such a ground. A mood on the other kind of ground, and the second set of `both`, trade ground and words. A ground you give in `overrides.colors.canvas` settles the mode itself. Only `mood: "original"` is limited to the modes the website has.

`overrides` accepts semantic colors, typography roles, spacing, density, and font metadata. Use these explicit values for selections taken from another style; `secondaryStyleId` only brings that style's accent as the secondary color, and `mood: "original"` with a contract rejects it. Unknown fields and conflicting `density` / `accentOverride` aliases are rejected. `contract` is optional. Without it you get the values in the format you asked for and `fonts`, the list of fonts to load; `json` also returns the unpinned `visualContract`.

With `contract`, the result includes the selected `visualContract`, source identity in `contract`, and `repairProposals`. Repairs stay unapplied until their exact proposal objects are sent back in `acceptedRepairs`; stale proposals are rejected. Apply accepted repairs with a single `light` or `dark` request; `both` requests return separate mode proposals. Keep `visualContract` alongside exported CSS: it carries component color pairs, font loading and license metadata, usage rules, provenance, and accepted repairs. Theme output also includes `roleStyles` and a complete `metadata` companion. Font loading and rendered appearance still require checks in the consuming app. The shared runtime includes seven portable MIT sources, including `fontSources.ts` metadata for Korean/Japanese heavy display fallbacks, but no browser font loader or font binaries.

## Export a DESIGN.md

`compose_design_tokens` with `format: "design-md"` returns the chosen direction as a [DESIGN.md](https://github.com/google-labs-code/design.md) file (spec version `alpha`), so other agents and tools can read it. The server never writes the file: save `content` as `DESIGN.md` in the project. `locale` sets the language of the headings, notes and rules; the look itself is in English.

```json
{
  "primaryStyleId": "brutalist-grid",
  "format": "design-md",
  "contract": { "schema": "webstylebook.visual.v1" },
  "locale": "ko",
  "designMd": { "tokenPlacement": "interleaved", "productType": "developer-tool" }
}
```

- `designMd.tokenPlacement`: `front-matter` (default) puts every token in one YAML block at the top. `interleaved` keeps only `name` and `description` there and puts each token group in a YAML block inside its section.
- `includeProse`, `includeDoDont`, and `includeStructure` (all `true` by default) control the prose, the Do's and Don'ts built from the generic page patterns, and the style's look in Overview. `productType` adds that product type's must-haves to Layout.
- Colors use DESIGN.md names: `primary` is the text color, `surface` the page background, then `accent`, `on-accent`, `surface-container`, `outline`, and so on. The Colors prose names the `compose_design_tokens` role behind each one. Color values are hex; translucent colors become 8-digit hex. Components reference tokens, for example `{colors.action-primary}`. Dimensions are px, em, or rem only, and fluid type keeps its maximum size.
- The result also has `sections`, `omitted` (sections left out, each with a reason), `lossy` (values DESIGN.md has no key for, such as a second color mode, status colors, motion, and shadows), `specVersion`, and `sourceHash`. The same input returns the same bytes.
- `webstylebook://design-md/{id}` serves the same file for one style from its pinned visual contract. Optional query parameters: `locale`, `mode`, `placement`. The file is in the style's first mood.

Every style, in both placements, all three locales, and with or without a contract, passes `npx @google/design.md lint` (0.4.0) with no errors. Its only warnings are text/background pairs below 4.5:1, which `compose_design_tokens` also reports.

## Localized output

Every tool takes an optional `locale`. Reason codes, guidance, and labels come back in the requested language:

```text
"en" | "ko" | "ja"     // English · 한국어 · 日本語
```

## Resources

Browse the catalog directly over MCP resources:

```
webstylebook://manifest
webstylebook://styles · /styles/{id}
webstylebook://motion · /motion/{id}
webstylebook://components · /components/{id}
webstylebook://principles · /principles/{id}
webstylebook://design-principles · /design-principles/{id}
webstylebook://foundations · /foundations/{id}?locale=ko · /foundations/sources
webstylebook://states/surfaces · /states/{surface} · /states/{surface}/{state}
webstylebook://products · /products/{id}
webstylebook://references · /references/{id}
webstylebook://policies/anti-patterns · /policies/verification · /policies/audit-checks
webstylebook://structure/banned-patterns · /structure/must-haves
webstylebook://design-md/{id}
webstylebook://workflows/improve-ui · /workflows/new-ui
webstylebook://typography/pairings · /typography/pairings/{id}
webstylebook://copy/guide/{locale} · /copy/patterns/{locale}
webstylebook://craft/guide/{locale} · /craft/probe.js · /craft/probe-playwright.js
```

Style detail accepts optional `locale`, `mode`, and expected `revision` query parameters, for example `webstylebook://styles/brutalist-grid?locale=ko&mode=light`. It returns one resolved locale and mode; unsupported values, duplicate parameters, and unknown query names return an explicit error.

Foundation detail accepts one optional `locale=en|ko|ja` parameter. `manifest.designFoundations` describes this independently versioned MCP knowledge layer; the website's canonical catalog and its content hash remain separate.

`webstylebook://workflows/new-ui` holds the full workflow and composition guidance for a new page or screen. The on-init instructions stay short and point to it, and `manifest.newUiWorkflow` names its entry tool.

`webstylebook://typography/pairings` lists alternative font pairings and, for each style, its authored fonts and the pairings that fit it. `/typography/pairings/{id}?locale=ko` returns one style's pairings with their Korean or Japanese faces, the `<link>` tags and CSS font stacks to paste, and the licences. The authored fonts from `compose_design_tokens` stay the default.

`webstylebook://copy/guide/{locale}` gives the rules for buttons, empty states, errors, loading, confirmations, numbers and register, and a writing voice for each product type with a sample hero, empty state and error. `webstylebook://copy/patterns/{locale}` lists the patterns to check page text against: a template line seen on generated pages is an `observation`, and a user count or percentage outcome without a source is `fix-now`.

## Prompts

Ready-made MCP prompts for common workflows:

`build-page` · `improve-ui` · `design-product` · `design-screen` · `complete-ui-states` · `redesign-with-style` · `audit-design-direction` · `review-in-fresh-context` · `audit-design-principles` · `audit-ux-principles`

`review-in-fresh-context` takes `request`, `target` and optionally `styleId` and `locale`, for a reviewer who did
not build the page: a new session that reads only the request and the page, not the builder's notes. It writes
down first impressions at 390px and 1440px before any tool, walks the task with the mouse and the keyboard, then
measures with `audit_rendered_checks`, `audit_rendered_ux`, `audit_rendered_craft`, `audit_page_structure` (with
`interaction-states`), `audit_copy` and, with a style, `build_style_specimen`, and validates against a plan that
lists the default groups and every measured group. It stays read-only and reports fixes without applying them.

`build-page` takes `product`, `pageRole` and `locale` and walks one new page from `start_ui_design`
to a look at the result and one `audit_copy`.

`improve-ui` starts the implementation/comparison workflow for existing interfaces. It asks only for
missing information that blocks execution, not routine reapproval. `audit-design-direction` is an
explicit review prompt: omitted scope defaults to read-only visual/content inspection. Its
`auditScope` and `changeScope` parameters still allow narrower reviews, proposals or implementation;
`implement-and-verify` continues through the improvement workflow.

Content coverage checks more than jargon: it tests whether material claims, conclusions, and
recommendations match their support and expressed certainty, whether prominent copy conveys concrete
context-specific information, and whether its visual emphasis matches information value, task
relevance, and support. Cards, statistics, and Sitemap links are still judged by their actual
user-task value rather than banned as types.

## Keep what worked through a redesign

Redesigns quietly drop links, form fields, handlers, the selectors a script queries, and must-haves. Before you redesign a page, save its rendered HTML (for example `document.documentElement.outerHTML`) and its CSS. When the redesign is built, pass both versions to `compare_page_revisions`:

```json
{
  "before": { "html": "<!doctype html>…", "css": ["…"] },
  "after": { "html": "<!doctype html>…", "css": ["…"] },
  "scriptSelectors": ["#cart-form", ".js-variant"],
  "productType": "commerce",
  "acknowledged": [
    { "kind": "link", "key": "/pricing", "change": "dropped", "reason": "Pricing moved to the sales contact page" }
  ]
}
```

| Inventory | What is compared | When it is lost |
|---|---|---|
| links | `a[href]`, with scheme and host lowercased, a trailing slash dropped, and query parameters sorted | FIX_NOW, major |
| fields | `input`, `select`, `textarea` by `name` (else `id`) within the form that owns them, and whether each keeps a label | FIX_NOW, major |
| options | each radio and checkbox value and `select` option of a field both pages have, by value; a new option label is `reworded` | RISK |
| form buttons | `button` and submit, image, reset, and button `input`s of each form, by role and name | FIX_NOW, major, when a form is left without a submit button; otherwise RISK |
| handlers | form action and method, `formaction`, inline `on*` attributes | FIX_NOW, major |
| test hooks | `data-testid`, `data-test`, `data-cy` | FIX_NOW, minor |
| script hooks | each `scriptSelectors` entry that matched the original | FIX_NOW, major |
| headings, figures, landmarks | h1–h3 text, image alt text and figure captions, `main`/`nav`/`footer` | RISK |
| words | visible words; Korean, Chinese, and Japanese by character | RISK when the original had more than 80 and the redesign keeps under 60% |
| must-haves | with `productType`, the must-haves `audit_page_structure` finds | FIX_NOW when one present before is missing or off the first screen |

A heading or link whose wording changed while its place or target stayed is reported as `reworded` (RISK). Forms are matched by method and action, then by the fields and buttons they share, then by position; when a page has fields or buttons in more than one form, their keys name the form, as in `form POST /login > name=email`. Options and form buttons are reported under `redesign-kept-fields` and acknowledged with `kind` `option` or `control`. An `acknowledged` entry needs the matching `kind`, `key`, and `change` and a reason of at least 12 characters; a shorter reason does not excuse the loss and adds a RISK finding. Links, headings, figures, landmarks, words, and must-haves count visible elements only. Fields, options, form buttons, handlers, and both kinds of hook also count hidden elements, because a hidden CSRF field, a closed dialog, or a cart drawer behind `display: none` is still part of how the page works.

The result has `verdict` (`PASS`, `FIX_NOW`, or `RISK`), an `inventory` with kept, lost, reworded, and acknowledged items, `wordCount`, `findings`, and `evidence` and `results` for the `redesign-kept-<inventory>` checks. To record them, call `get_design_audit_plan` with `revisionPreservation: true` (and the same `productType`); that plan holds only these checks, so `validate_design_audit_result` accepts the evidence and results as they are. Plans without `revisionPreservation` keep their checks and hash.

### Principle checks and evidence methods

Selecting `designPrincipleIds` or `uxPrincipleIds` adds one check per verify sentence of each principle, `principle-<design|ux>-<id>-verify-<n>`, beside the four general `principles` checks. Each principle in `principles` lists its `checkIds`, and `coverage.principleChecks` counts them. Answering the general checks does not answer these. A reviewed table in `src/audit/principle-verify.ts` assigns each sentence the method that can answer it, and an asserted verdict needs conclusive evidence whose `method` is one the check accepts (`evidenceMethods`); otherwise the validator reports `EVIDENCE_METHOD_NOT_ACCEPTED` and the verdict is `NOT_VERIFIED`.

| Evidence `method` | Supports | Does not establish |
|---|---|---|
| `static` | that a label, attribute, structure, or token exists | that it is clickable or understood |
| `browser` | hit areas, focus order, recovery, state kept, rendering at a viewport or mode | how long people take to choose |
| `agent-review` | a reasoned concern or improvement hypothesis about hierarchy, grouping, density | user success or satisfaction |
| `participant`, `analytics` | time, errors, completion, recall measured under stated conditions | the same result for other users, tasks, or products |

For example, Hick's law's first sentence (time to first meaningful choice) accepts only `participant` or `analytics` evidence, so an agent timing its own clicks leaves it `NOT_VERIFIED`; its second sentence (priority styling matches frequency and consequence) accepts an `agent-review`. The checks are `when-present`: a sentence about something the page does not have is `NOT_APPLICABLE` with `inapplicable` evidence.

## Audit result contract

`get_design_audit_plan` returns an `identity` with the catalog version/hash and a deterministic
`planHash`. After inspecting the actual implementation, submit the same plan query plus:

- one target per inspected route or screen, state, viewport, theme, locale, and role. A check whose
  criterion names a viewport counts only on a target in it (`mobile-renders-cleanly` ≤390px,
  `desktop-composition-holds` ≥1280px; answer `NOT_APPLICABLE` on other targets), and
  `no-horizontal-scroll` covers its range only with narrow (≤390px), medium (391–1439px), and wide
  (≥1440px) targets;
- evidence with a durable artifact reference, content hash, or exact route/selector/file/region.
  Static and `before` evidence must match its target's `route`; `input`, `after`, and `recovery`
  evidence may record the route an interaction led to (for example `/checkout` → `/confirmation`);
- a before/input/after/recovery phase for interaction evidence, and for checks about the result of an
  action (keyboard focus, reduced motion, form errors, navigation) an `after` observation with a
  `passed` or `failed` outcome;
- one result for every planned check/target pair; and, optionally, `supersedes` on evidence that
  replaces an earlier item (a re-run after a fix or a corrected false positive) and `scopeExclusions`
  for planned surfaces, required states, or viewport ranges left out on purpose, each with a reason.

`validate_design_audit_result` regenerates the plan and rejects stale plan hashes, missing or duplicate
result slots, broken evidence references, cross-target evidence, evidence from another route, invalid
regions, unsupported `NOT_APPLICABLE` (including one that cites passed, failed, or indeterminate
evidence), and `PASS` that lacks required evidence or an after-action outcome, sits outside the
viewport its check names, or contradicts failed evidence. Missing result
slots are materialized as `NOT_VERIFIED`, never hidden. `coverage.reportingState` says whether every
slot of the submitted targets has a result; `coverage.scope` compares the plan's surfaces, required
states (`stateCoverage`), and viewport ranges with the targets that have verified results, and lists
what is missing as warnings; `coverage.state` is `full` only when both are. A plan that names only
`global` reports the basis `submitted-targets-only`. These viewport, phase, and scope rules live in the
validator and do not feed `planHash`; `supersedes` and `scopeExclusions` are optional, and the result
hash includes `scopeExclusions` only when given. With `includeGroups` containing `structure`,
the plan adds one check per generic page pattern, which needs `manual` evidence of the task judgment when the pattern is there, and `productType` adds one per must-have;
`audit_page_structure` returns evidence and results for those check ids that the validator accepts as they are. The opt-in `copy` group adds one check per copy pattern of the plan's `locale` (with `productType`, also the voice checks), answered by `audit_copy`; the opt-in `assets` group adds the font and image checks (`assets-font-choice` only with `styleId`), answered by `assets.evidence` and `assets.results` of `audit_page_structure`. The opt-in `craft` group adds the 15 craft checks, answered by `audit_rendered_craft`; `craft-decoration-purpose` and `craft-reference-match` need screenshot and manual evidence. The opt-in `interaction-states` group adds `interaction-focus-style`, `interaction-hover-style` and `interaction-disabled-style`, answered by `interactionStates.evidence` and `interactionStates.results` of `audit_page_structure`, and `interaction-hover-feedback`, answered by `audit_rendered_checks`. The opt-in `themes` group adds `theme-dark-text-contrast`, `theme-dark-color-scheme` and `theme-forced-colors-focus`, answered by `audit_rendered_checks` on a dark and a forced-colors render; a verdict counts only on a target whose `theme` is the one the check names (`dark` or `high-contrast`), and `THEME_NOT_VERIFIED` warns while a theme has no verified target, until a `scopeExclusions` entry gives a reason. An `includeGroups` list replaces the default groups, so list them too when you add an opt-in group to a full review. `audit_rendered_checks` also answers `no-horizontal-scroll`, `body-text-meets-contrast` and `keyboard-focus-is-visible` of the default groups. With `revisionPreservation: true`, the plan holds only the `redesign-kept-*` checks that `compare_page_revisions` answers. The result carries content-addressed plan,
evidence-bundle, and normalized-result hashes for comparable rechecks. The tool never opens the
artifact references and never turns contract validity into a design-quality score.

The repository includes a reproducible contract-quality benchmark:

```bash
npm run eval:audit-contract
```

Across 24 labeled normal and adversarial cases (14 human-labeled; the 10 added for #22 and #23 take their labels from those issues), legacy pass-through verdicts score 9/24
(37.5%) with 13 false `PASS` results. The validator scores 24/24 with 0 false `PASS` results and
classifies every contract-valid/invalid case correctly. The corpus covers missing, narrative-only,
unknown, cross-target, indeterminate, phase-less, blocker/major/minor failure, honest
`NOT_VERIFIED`, and valid/invalid `NOT_APPLICABLE` cases, plus `NOT_APPLICABLE` citing failed evidence,
before-only interaction, evidence from another route, and checks judged at the wrong viewport, each
with a valid control (inapplicable evidence, a route transition, a superseded failure, an in-range
viewport). It scores per-slot verdicts and contract validity, not planned-scope coverage. This
demonstrates result-contract correctness; it does not claim that subjective visual judgment itself
is 100% accurate.

## CLI

Your MCP client starts the server for you. With no arguments (or `--stdio`), the command runs the server over stdio and waits for a client. The other options print and exit:

```bash
npx -y web-stylebook-mcp --help
npx -y web-stylebook-mcp --version
npx -y web-stylebook-mcp --catalog-info       # catalog version, hash and counts
npx -y web-stylebook-mcp --validate-catalog   # non-zero exit on failure
```

The same tools also run without an MCP client. Each command starts the server in-process, so the
arguments are checked by the same schemas and the results match an MCP call exactly:

```bash
npx -y web-stylebook-mcp tools                            # tool names with a one-line summary
npx -y web-stylebook-mcp schema compose_design_tokens     # input JSON Schema
npx -y web-stylebook-mcp call compose_design_tokens --input args.json
echo '{"primaryStyleId":"quiet-utility","format":"json"}' | npx -y web-stylebook-mcp call compose_design_tokens -
npx -y web-stylebook-mcp read webstylebook://workflows/improve-ui
```

`call` prints the structured result as JSON; `--text` prints the short text summary instead.
Arguments come from a JSON string, `-` for stdin, or `--input <file>`. Prefer a file, because
inline JSON breaks in some shells, notably Windows PowerShell. Exit code 0 means success. Exit
code 1 means the tool returned an error, and the `error` object is still printed on stdout. Exit
code 2 means a usage mistake, with help on stderr.

## Privacy & security

| Property | |
|----------|---|
| API key | None |
| Model calls | None |
| Network access | None — works fully offline |
| Project filesystem access | None — the server only reads its bundled catalog snapshot |
| Behavior | Deterministic, read-only |

The server reads from a catalog snapshot bundled in the package. Nothing is sent anywhere; the same inputs always yield the same contracts. To report a vulnerability, follow [SECURITY.md](../SECURITY.md).

## Compatibility

- **Node:** ≥ 20
- **Transport:** stdio (Model Context Protocol)
- **Clients:** Codex CLI / IDE extension, Claude Code, Claude Desktop, Cursor, Windsurf, and any MCP-compatible client

Tool inputs are unchanged apart from new optional values. A style's guidance is in `look`; up to 0.26 it was `structure`, which also carried a page layout. Plans requested without `includeGroups` keep their checks and hash, because the `structure` group is opt-in. Calls without `contract` use the same authored type, spacing, borders, radii, shadows and motion as calls with it, in the colors of the style's first mood. Pass `contract` for the full authored specification. The shared contract is additive; no new tool is required.

## Development

```bash
npm ci
npm test       # builds, then runs the test suite
npm run dev    # runs the server from source over stdio
```

Changes are listed in [CHANGELOG.md](../CHANGELOG.md). The [release guide](../RELEASING.md) covers publishing from this repository and updating the bundled catalog.

## License

[MIT](../LICENSE) — covers the code **and** the bundled catalog snapshot (free for commercial use).

> The [webstylebook.com](https://webstylebook.com) website is licensed CC BY-NC. The same owner grants an MIT license for the catalog snapshot bundled in this package.
>
> UX-principle entries are independently written application and verification guidance. They
> attribute and link to [Laws of UX](https://lawsofux.com) (CC BY-NC-ND 4.0) and supporting
> references; Laws of UX prose, illustrations, and page layouts are not bundled.
>
> Interface-design-principle entries form an independently authored, task-oriented review system for
> contemporary interfaces. They cover semantic structure, responsive reflow, localization, tokens
> and themes, multiple input modes, complete state models, recovery, and motion preferences.
