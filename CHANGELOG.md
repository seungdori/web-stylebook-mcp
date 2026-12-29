# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/), and the project adheres to
[Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.29.1] — 2026-12-30

### Changed

- `audit_rendered_checks` answers the `theme-*` checks in a call of their own and refuses a call that mixes them with
  the other checks, so each result stays within 20 KiB again. A theme call takes up to five measurements, the light
  renders of the other calls and a dark and a forced-colors one, so every target gets a theme result. Its evidence ids
  start with `themes:`, so the evidence of both calls can be submitted together (#19).
- On a dark render `body-text-meets-contrast` gives the dark-theme fix, and on a forced-colors render
  `keyboard-focus-is-visible` gives the outline fix that forced colors keep (#19).

### For maintainers

- `visual:benchmark` measures `audit_rendered_checks` in both kinds of call (#19).

## [0.29.0] — 2026-12-29

### Added

- The opt-in `themes` audit group: `theme-dark-text-contrast`, `theme-dark-color-scheme` and
  `theme-forced-colors-focus`. `audit_rendered_checks` answers them from probe 4 measurements of a render made with
  `prefers-color-scheme: dark` (or the page's own dark theme on) and of one made with `forced-colors: active`, and
  each target it returns carries its `theme`. `validate_design_audit_result` counts a theme check only on a target of
  that theme and warns with `THEME_NOT_VERIFIED` while a theme has no verified target (#72).
- The craft probe is now probe 4. It records the theme of the render: what the browser was asked for, the root's
  `color-scheme` and how much of the page painted dark. Its focus measurement no longer counts a change that draws
  nothing, such as an outline color under `outline-style: none` or a border color on a border 0px wide (#72).
- `showcase/harness/benchmark.mjs` judges the ten committed blind pairs again with headless judge sessions, in rounds
  with the sides swapped, and scores the answers: the share that prefer the MCP build with a 95% interval, how often a
  judge picks the same build with the sides swapped, and the defects listed per arm. It runs only when you start it
  (#72).

### Changed

- The bundled catalog matches the website at `12c18d3` (`contentHash`
  `sha256:3711039246a6864a3596717e7ad45e0b6284e11837a3a346afa8eb8f81ef7d5d`). Thirteen reference translations change;
  ten of them are Korean fields that held Japanese text (#72).
- Catalog validation rejects a Korean field with kana, a Japanese field with Hangul, and a reference analysis field
  left untranslated (#72).
- `audit_rendered_checks` answers `body-text-meets-contrast` NOT_VERIFIED on a forced-colors render, because forced
  colors replace the page's colors. Its whole result stays within 24 KiB with every check (20 KiB before the three
  theme checks; the four earlier checks still fit 20 KiB), and its `rulesetHash` changes with probe 4 (#72).

### Unchanged

- Plans requested without `themes` keep their checks and hash. Dependencies.

### For maintainers

- `catalog:check-canonical` and `visual:check` compile the website checkout in memory and compare the result with the
  bundled files. They no longer read the website's git-ignored `packages/mcp/generated/` folder, which can be older
  than its source; that is how the stale translations passed. Pass the website checkout:
  `npm run catalog:check-canonical -- ../showcase`. A difference is listed by path (#72).
- `scripts/craft-measure.mjs --media name=value` emulates a CSS media feature before the page loads, for example
  `prefers-color-scheme=dark` or `forced-colors=active`. Without it the page renders light (#72).
- `visual:benchmark` also measures `audit_rendered_checks` on the light, dark and forced-colors renders of the themes
  fixture (#72).

## [0.28.0] — 2026-12-28

### Added

- `audit_rendered_checks` answers `no-horizontal-scroll`, `body-text-meets-contrast` and `keyboard-focus-is-visible`
  from the craft probe at three widths and your screenshots. With screenshots taken with the pointer on a control, it
  also answers the opt-in `interaction-hover-feedback` (#71).
- The craft probe is now probe 3. It also measures what sticks out sideways, the contrast of text over its CSS
  background, and what changes on a control when it gets focus. With results from an older probe, contrast and focus
  stay NOT_VERIFIED (#71).
- The opt-in `interaction-states` audit group. `audit_page_structure` finds focus outlines removed with nothing in
  their place, and styled buttons or disabled controls without a hover or disabled rule. An `includeGroups` list
  replaces the default groups, so name them too (#71).
- `build_style_specimen` returns one HTML sheet of a style in a mood for your browser to capture. Your captures come
  back as a reference for the `style-direction-is-visible` check (#71).
- The `review-in-fresh-context` prompt: a read-only review by someone who did not build the page (#71).

### Unchanged

- Plans requested without `interaction-states` keep their checks and hash. The catalog and dependencies.

### For maintainers

- `docs/listings.md` records the official MCP Registry listing from 0.27.1 and the prepared awesome-mcp-servers
  line (#70).
- `visual:benchmark` measures `audit_rendered_checks` and `audit_page_structure` with the interaction-state checks
  (#71).

## [0.27.1] — 2026-12-25

### Changed

- `claymorphism`, `fusion-noir-metal`, `liquid-metal`, `fusion-soft-inflate` and `fusion-clay-aurora` ask for a true 3D
  picture, from an image generator or one frame of three.js saved as an image, with values for the material, the light
  and the camera. Before, they described gradients, inset shadows and SVG textures (a9eff9a).
- `claymorphism`, `soft-pastel`, `fusion-soft-inflate` and `fusion-clay-aurora` name a Korean and a Japanese font for
  their display type (a9eff9a).
- `start_ui_design` says that the scene fills the first screen and that a task with several steps, such as booking,
  starts there with one control (a9eff9a).
- The README shows one studio in five styles and explains styles and moods (1696d93).

### Unchanged

- Tools, response schemas, the catalog and dependencies.

## [0.27.0] — 2026-12-25

0.26.0 was not published to npm. If you come from 0.25.0, read its notes below as well.

### Breaking

- A style is a look with moods, not a page to copy. `structure` is now `look` on `recommend_design_direction`
  candidates, `start_ui_design` and `webstylebook://styles/{id}`: color, type, surface, shape, space, motion, imagery
  and CSS techniques. The layout comes from the product. `archetype`, `signatureMoves` and the must-have moves are
  gone, and the schema is `webstylebook.structure.v2` (19075ab).
- `webstylebook://styles/{id}` no longer returns `description`, `summary`, `layout`, `motion`, `typography`,
  `visualProfile`, `constraints`, `accent` and `palette`. Read `look` and `moods` (19075ab).
- `compose_design_tokens` returns the colors of the style's first mood unless `mood` names another.
  `mood: "original"` returns the website's colors. Without `contract` it returns `visualContract` only in `json`, and it
  no longer returns the contract's notes and its comparison with the specimen (19075ab).
- `audit_page_structure` findings carry `fix`, one sentence, instead of `replaceWith` and `replacements`. The 122
  style-specific checks and the `style-fidelity` claim are gone. A generic page pattern is a `shape-observation`,
  NOT_VERIFIED until you judge it against the task (19075ab).
- A new page ends with a look at it on a phone and a desktop width and one `audit_copy`. The other audits run when you
  ask for a review. If you copied `skills/CLAUDE.md`, `skills/AGENTS.md` or the Cursor rule, copy it again (19075ab).
- The copy brief of `start_ui_design` no longer returns sample buttons and lines, and the photo plan of a local
  business asks for `offer` instead of `dishes` (19075ab).

### Added

- Six moods for each of the 48 styles, each with its materials, light, pictures, two scenes and a few colors.
  `compose_design_tokens` takes one as `mood` and puts your own colors on top. `colorMode` works for every style
  (19075ab).
- `compose_design_tokens` returns `techniques`, how to build the look in CSS, and `fonts`, the fonts to load (19075ab).
- `audit_rendered_ux` finds likely usability problems on the rendered page, such as small targets, unnamed fields and
  errors that do not say how to fix them (#68).
- The improvement workflow has an `explore` stage, and `validate_design_improvement_result` accepts `findings` and
  `exploration`. Both are optional now and will be required in the next validation version (#68).
- `get_ux_principle_plan` takes `symptoms`, what you saw on the page (#68).
- `recommend_design_direction` and `start_ui_design` read use cases, page names and constraints written in English,
  Korean or Japanese. A constraint that did not change the ranking is listed in `missingInformation` (19075ab).
- Six interface design principles, 37 in all, on repeated sections, chart accuracy, checking AI answers, approval before
  AI acts, search dead ends and notification urgency (#69).

### Changed

- The catalog and visual contracts follow web stylebook `ee90b6d`. The catalog content hash is now
  `sha256:2bb943b2ceac167e63b1dbd4d65d6e68906128ffd23a5ac510525e98778241dc` (19075ab).
- Improvement validation version 4: every improvement plan hash changes. Audit plans that select a principle with a new
  check have one more item (#68, #69).
- Tied styles are listed in an order that depends on the brief instead of by id (19075ab).
- `start_ui_design` loads the authored Google fonts with one stylesheet link (19075ab).

### Fixed

- "Dark mode required" lowered every dark style. It now lowers only the styles without a dark mood (19075ab).
- The first `next` call of `start_ui_design` failed because it had no `format` (19075ab).
- `assets-font-choice` accepts the second typeface that a style's look asks for (19075ab).
- Opening hours written as "운영 시간" or "運営時間" no longer make a studio business software, and "store" as a verb no
  longer makes a product a shop (19075ab).

### For maintainers

- `npm run guides:sync` lists the website's style pages that changed since their look was last reviewed, and a test
  fails until each one is reviewed (19075ab).

### Unchanged

- Dependencies.

## [0.26.0] — 2026-12-20

### Added

- `audit_rendered_craft` measures the rendered page with the craft probe at two viewports and returns
  findings, fixes, differences from up to three reference pages, and evidence for the new opt-in `craft`
  group of `get_design_audit_plan`, in English, Korean or Japanese (#67).
- Craft guidance: seven techniques that make a page look finished (type pairing, tracking and leading by
  size, few type sizes, Korean and Japanese line breaks, colour restraint and spacing rhythm, consistent
  assets, calibration against reference pages), as `craft` foundations that improvement plans and
  `get_design_principle_plan` return (#67).
- Resources `webstylebook://craft/probe.js`, `webstylebook://craft/probe-playwright.js` and
  `webstylebook://craft/guide/{locale}` (#67).

### Changed

- The catalog follows the website at `971a643`: 43 of the 48 styles were redesigned, and the catalog has
  37 components (was 20), 29 UX principles (was 23) and 31 interface design principles (was 25).
  Recommendations, structure guides and type pairings change with it (6ccd5ec).
- The catalog content hash is now
  `sha256:494a5aec22c6d2390c5d1a9a03fa22f5b3e5be0c6d6e640f53aff36d22dd666b`. The foundation library hash
  and every improvement plan hash also change (#67, 6ccd5ec).
- `start_ui_design`, the workflows, the `build-page` prompt, the skill and the client blocks run
  `audit_rendered_craft` after `audit_copy`. 17 tools (was 16) (#67).
- `compose_design_tokens` without `contract` keeps a style's authored faces when its display face is a
  serif. Korean and Japanese display and heading roles keep half of the authored negative tracking, at
  most -0.03em. A variable font carries `weightRange`, and its stylesheet loads that whole range (6ccd5ec).

### Deprecated

- `webstylebook://components/toast-snackbar` and `webstylebook://components/badge-chip` return a notice
  that names their replacements (`toast`; `badge` and `chip`). They will be removed in a later release
  (6ccd5ec).

### For maintainers

- `scripts/craft-measure.mjs` and `tests/fixtures/craft/` calibrate the craft bands, and
  `docs/research/craft-calibration.md` records the sources (#67).
- The website parity fixture is pinned to `971a643` (6ccd5ec).

### Unchanged

- Dependencies.

## [0.25.0] — 2026-11-25

### Breaking

- `compose_design_tokens` with `format: "json"` no longer returns `rendered`; it repeated the JSON the result
  already carries. Read `visualContract` (with `contract`) or `tokens`. The text channel still prints the JSON,
  and the other formats keep `rendered` (#64).
- Evidence items from `audit_page_structure` (assets included), `audit_copy` and `compare_page_revisions` no
  longer carry `producer`; each result names it once in `identity.producer`. `validate_design_audit_result`
  accepts evidence with or without it (#64).
- The `start_ui_design` photo plan keeps `credit` and `fallback` and adds `rulesUri`. `termsChecked`,
  `licenses`, `pick`, `dont` and `markup` moved to that resource, `webstylebook://photos/rules/{locale}` (#64).
- The npm package no longer contains `generated/catalog.v1.json` and `generated/visual-contracts.v1.json`.
  They ship byte for byte, brotli-compressed, as `dist/generated/*.json.br`. Code that read those two files
  from an installed package reads the compressed copies or the repository (#64).

### Fixed

- `assets-font-loading` no longer asks to load a Korean or Japanese web font that a system face listed
  before it already draws, such as Noto Sans KR after Apple SD Gothic Neo or Malgun Gothic. It now reads a
  `font` shorthand that starts with a weight (`font: 400 16px/1.6 "Noto Sans KR"`) (#64).

### Changed

- `compose_design_tokens` notes, with `contract`, say to load each external family in
  `visualContract.typography.fonts` from its `stylesheetUrl` (#64).
- The server instructions are shorter (1,423 characters) and route the same way (#64).

### For maintainers

- `npm run eval:static` scores saved pages with `audit_page_structure`, its asset checks and `audit_copy`, as
  JSON and markdown. CI runs it on the repository fixtures, and a snapshot test keeps the result.
  `--experiment <dir>` reads a before/after folder without writing to it (#63).
- `npm run build` and `prepack` write the compressed snapshots (`scripts/pack-generated.mjs`). The packed
  package is 1,171,832 B in CI (#64).

### Unchanged

- Tool inputs, audit plan hashes, the catalog snapshot and the dependencies are the same as in 0.24.1.

## [0.24.1] — 2026-11-25

### Fixed

- 0.24.0 named the entry tool in `skills/CLAUDE.md` and the skill only as
  `mcp__web-stylebook__start_ui_design`, its name when you add the server with `claude mcp add`. A
  plugin install names it `mcp__plugin_web-stylebook_web-stylebook__start_ui_design`, so the
  `select:` hint missed it. Both files now give both names, and the block tells the agent to load the
  tool with a ToolSearch keyword query for `start_ui_design`, which finds either. The note for a
  server added under another key covers the plugin prefix. If you copied `skills/CLAUDE.md` from
  0.24.0, copy it again (#61).

### Unchanged

- Tool inputs and results, server instructions, audit plan hashes, the catalog snapshot and the
  dependencies are the same as in 0.24.0.

## [0.24.0] — 2026-11-25

### Added

- `build-page` prompt: takes `product`, `pageRole` and `locale` and walks one new page from
  `start_ui_design` through `audit_page_structure` and `audit_copy` to `validate_design_audit_result`
  (#59).
- A Cursor rule for `.cursor/rules/web-stylebook.mdc` in the reference (en, ko, ja) (#59).

### Changed

- `skills/CLAUDE.md` and `skills/AGENTS.md` start with the entry tool. The first line of CLAUDE.md
  names `mcp__web-stylebook__start_ui_design`, because Claude Code shows MCP tools by name only until
  it loads them. Both give the new-page order: `start_ui_design`, `compose_design_tokens` if needed,
  the build, `audit_page_structure` and `audit_copy`, then `validate_design_audit_result`. Each block
  is about 6 KB instead of 15 KB. If you copied an earlier block into a project, copy it again (#59).
- The skill description and its new-page steps, the README, and the `design-product`,
  `design-screen` and `redesign-with-style` prompts start a new page with `start_ui_design` (#59).
- In Korean and Japanese, the `start_ui_design` photo plan gives its pick, credit, don't, markup and
  fallback rules in that language instead of English (#59).

### Unchanged

- Tool inputs, server instructions, audit plan hashes, `compose_design_tokens`, the catalog snapshot
  and the dependencies are the same as in 0.23.0.

## [0.23.0] — 2026-11-25

### Breaking

- Since 0.22.1, `audit_page_structure` findings have a new shape: `replaceWith.moves` lists
  `{ id, name }`, `replaceWith.archetype` is the string `"hero"` or `"sectionOrder"`, and each named
  move's purpose and build steps and the hero or section order are in the `replacements` field. Evidence
  items no longer carry `actual` or `producer.configHash`. Code that read `replaceWith.moves[].build` or
  `replaceWith.archetype.hero` reads `replacements` instead. 0.22.1 listed this under Changed (#55).

### Changed

- A stock-photo hero is an observation when the page names the photo's stock site ("Photo by … on
  Unsplash" or a link to it): `audit_page_structure` returns `NOT_VERIFIED` even with a `styleId` and
  asks whether the photo shows the product's own place, material or use. Without the credit it stays a
  defect, and placeholder services are never credited. `assets-image-credit`, the `start_ui_design`
  photo rules and the bundled skill use the same rule. The structure ruleset hash changes; structure
  plan hashes do not (#57).
- `ko-buzzwords` also matches verb forms such as 혁신하세요 and 가속화합니다; plain nouns such as 혁신 사례
  still pass. A Korean `copy` plan hash changes (#57).

### Unchanged

- Tool inputs, `compose_design_tokens`, the catalog snapshot and the dependencies are the same as in
  0.22.1.

## [0.22.1] — 2026-11-25

### Fixed

- `audit_copy` now finds Korean marketing clichés such as "혁신적인 솔루션으로 비즈니스를 한 단계
  끌어올리세요" (`ko-buzzwords`); plain uses of the same words still pass. Korean has every pattern topic
  English or Japanese has (25 patterns). A Korean plan with the `copy` group gains the
  `copy-ko-buzzwords` check, so its plan hash and the `audit_copy` ruleset hash change (#55).
- `audit_page_structure` results no longer repeat the same text in every finding; the largest result on
  the benchmark page is 47,768 bytes, within a new 48 KiB budget (#55).

### Changed

- `audit_page_structure`: `finding.replaceWith.moves` lists `{ id, name }`, `finding.replaceWith.archetype`
  is `"hero"` or `"sectionOrder"`, and the new `replacements` field holds each named move's purpose and
  build steps and the hero or section order, once. Evidence items no longer carry `actual` or
  `producer.configHash`, and the asset checks share one evidence item per outcome (#55).

### Unchanged

- Tool inputs, plans without a Korean `copy` group, `compose_design_tokens`, the catalog snapshot and the
  dependencies are the same as in 0.22.0.

## [0.22.0] — 2026-11-25

### Added

- `audit_copy` checks the visible text of a page, or plain copy, against the 24 copy patterns and,
  with `productType`, the product voice. Each finding has its selector or line, the matched text and
  the fix, and the results answer the new opt-in `copy` audit group. The result stays within 16 KiB
  (#53).
- `audit_page_structure` returns an `assets` section with 8 font and image checks: web fonts loaded,
  swapped and matching the style or its pairings; images that are not placeholders, come from Unsplash,
  Pexels or the product, are credited, and have alt text and a reserved size. Its results answer the
  new opt-in `assets` audit group (#53).

### Changed

- The server has 16 tools (was 15). The on-init instructions, `webstylebook://workflows/new-ui` and the
  `start_ui_design` next calls include `audit_copy` (#53).
- `get_design_audit_plan` accepts `productType` with the `copy` group alone. Plans without the new
  groups keep their checks and hash, and `audit_page_structure` keeps its `evidence` and `results`
  (#53).

### Unchanged

- `compose_design_tokens`, the catalog snapshot, its hashes and the dependencies are the same as in
  0.21.0.

## [0.21.0] — 2026-11-25

### Added

- `start_ui_design`, the entry tool for a new page or screen. One call returns the top three
  directions, the chosen style's structure and the page's must-haves, the fonts with loading code, a
  photo plan (when to use photos, what to look for on Unsplash or Pexels, how to credit them), a copy
  brief and the next calls. The result stays within 16 KiB (#51).
- Copy guidance: `webstylebook://copy/guide/{locale}` gives rules for buttons, empty states, errors and
  register and a voice for each of the 14 product types; `webstylebook://copy/patterns/{locale}` lists
  24 patterns to check page text against in English, Korean and Japanese (#50).

### Changed

- The on-init instructions, `webstylebook://workflows/new-ui` and `manifest.newUiWorkflow` send a new
  page to `start_ui_design` first. `recommend_design_direction` works as before; call it after
  `start_ui_design` for more directions (#51).
- The server has 15 tools (was 14); the MCP bundle `manifest.json` lists the new one (#51).

### Unchanged

- `compose_design_tokens`, the catalog snapshot, its hashes and the dependencies are the same as in
  0.20.0.

## [0.20.0] — 2026-11-25

### Added

- Type pairings: `webstylebook://typography/pairings` lists 25 alternative font pairings and each
  style's authored fonts. `webstylebook://typography/pairings/{id}?locale=en|ko|ja` returns two to
  five pairings for one style, with Korean and Japanese faces, the `<link>` tags and CSS font stacks
  to paste, and the licences. The pairings use only families and weights the visual contracts
  already load (#48).

### Unchanged

- Tool responses, the catalog snapshot, its hashes and the dependencies are the same as in 0.19.0.

## [0.19.0] — 2026-11-25

### Added

- `pageRole` on `recommend_design_direction` and `compare_design_directions` says what the page or
  screen does, such as `marketing-landing`, `dashboard`, `docs` or `settings` (12 roles). When
  omitted, it is inferred from a page name in the description (English, Korean, Japanese). The page
  role sets the default density and usage frequency and adds the product type the page serves, so
  a landing page for an `operational-saas` product no longer gets a dashboard style first. Briefs
  that name no page rank as before (#46).
- The resource `webstylebook://workflows/new-ui` (`manifest.newUiWorkflow`) holds the new-page
  workflow and the composition guidance, and `webstylebook://workflows/improve-ui` has a
  `guidance` field with the existing-UI guidance (#45).

### Changed

- The on-init server instructions are 1,424 characters (were 7,111). They open with the rule for
  any new page or screen: call `recommend_design_direction` first. The detailed guidance moved,
  unchanged, to the two workflow resources above (#45).
- Every tool description starts with when to call the tool (#45).

### Unchanged

- The catalog snapshot, its hashes and the dependencies are the same as in 0.18.1.

## [0.18.1] — 2026-11-25

### Changed

- The npm package no longer includes source maps (`dist/**/*.map`) or the reference and research
  documents (`docs/reference*.md`, `docs/research/design-foundations.md`); read them on GitHub.
  The server never loads them, so tools, resources and the bundled skill are unchanged. The package
  is about 1.47 MB, within the 1,572,864-byte budget again (0.18.0 was 1,689,236 bytes).
  `README.ko.md` and `README.ja.md` stay, because npm always packs README files.

### For maintainers

- CI runs `npm run visual:benchmark`, which fails when the package or the visual artifacts exceed
  their size budgets.

## [0.18.0] — 2026-11-25

### Added

- Japanese editions of the README and the reference (`README.ja.md`, `docs/reference.ja.md`), both
  shipped in the npm package, a Japanese edition of the showcase pages, and Korean and Japanese
  editions of the demo guide (#41).

### Changed

- The bundled catalog is the web-stylebook `a9d40ee` snapshot. The website redesigned all 48
  styles, so their visual contracts, descriptions and recommendation facets are new, and design
  references carry a `preview` image URL (#42).
- Six styles now have one authored color mode: `platform-core`, `terminal-core`, `console-launch`
  and `duotone-bold` are dark only, `neumorphism` and `fusion-grain-mono` light only. With
  `contract`, `compose_design_tokens` returns an error for the other mode and for `colorMode: "both"`;
  without `contract` it still returns the family-derived tokens (#42).
- Structure guides follow the new designs: archetypes, signature moves and style bans (181, was 142)
  change for every style, so `audit_page_structure` results and structure plan hashes change for any
  `styleId` (#42).
- Recommendations follow the new facets, and some briefs get a different top pick.
  `healthcare-portal` no longer lists `notion-style` as a primary pick (#42).
- Korean and Japanese tool text says 문제 / 問題 for an obstacle and 서비스 중단 / サービス停止 for an
  outage, instead of a word that reads first as "disability", so Korean and Japanese improvement
  plan hashes change (#41).
- The catalog hash is `sha256:2773e919…` (was `33f3638c…`) and the visual library hash
  `sha256:5d0c3a35…` (was `72bd2fd8…`); `catalogVersion` stays `0.10.1`. Update a pinned
  `contract.contentHash`, and request plans again before validating against them (#42).

### Unchanged

- Dependencies are the same as in 0.17.0.

## [0.17.0] — 2026-11-25

### Added

- The README's Install section is grouped by client. Claude Code gains `--scope` options and a
  `.mcp.json` example, Codex a `~/.codex/config.toml` example, and VS Code (GitHub Copilot) an
  install button and a `.mcp.json` or `~/.copilot/mcp-config.json` example (#36, #39).
- `mustHaveConditions` on `audit_page_structure` and `get_design_audit_plan` sets a named must-have
  aside with a stated reason, for example `single-variant` for a product without a variant choice
  (#31).
- `manifest.json` packages the server as an MCP bundle (`.mcpb`).
  [docs/listings.md](docs/listings.md) has the build steps. The bundle is not published yet (#39).

### Changed

- Without `styleId`, `audit_page_structure` reports a layout shape it finds, such as a centered
  hero, as an observation (`NOT_VERIFIED`) for the agent to judge against the page's task. With
  `styleId`, the style's patterns and missing must-haves fail as before (#30).
- A must-have that is present only below the estimated first screen is `RISK` instead of
  `FIX_NOW`. It stays `FIX_NOW` when the action it belongs to is on the first screen, such as a
  price below an add-to-cart button (#31).
- `get_design_audit_plan` adds a check for each verify sentence of a selected design or UX
  principle and names the evidence methods that can answer it. A PASS, RISK or FIX_NOW on such a
  check without evidence of one of those `method` values is NOT_VERIFIED (#32).
- `validate_design_improvement_result` takes a `method` on checks, and a `claim` and
  `successCriterion` on changes. A pass observed by a method that cannot show the result, such as
  `static` for a behavior check, is not verified. A change that rests only on style preference does
  not count as an improvement, and a hypothesis needs a success criterion (#33).
- Plan hashes change for structure plans without `styleId`, plans that select principles, and
  improvement plans (`validationVersion` 3). Request a plan again before validating against it
  (#30-#33).

### For maintainers

- `npm run visual:sync` accepts website revisions that import zod through `src/utils/zod.ts` (#35).
- `scripts/generate-website-parity-fixture.mts` regenerates the website parity fixture from a
  website checkout (#38).
- [docs/research/issue-20-evaluation.md](docs/research/issue-20-evaluation.md) lists how each case
  reported in #20 is handled and which test covers it (#34).

### Unchanged

- The bundled catalog, visual contracts and dependencies are the same as in 0.16.0.

## [0.16.0] — 2026-11-24

### Added

- Cursor install at the top of the README's Install section: an "Add to Cursor" button, Cursor's
  `cursor://anysphere.cursor-deeplink/mcp/install` deeplink and a `.cursor/mcp.json` example.
  GitHub removes `cursor://` links from rendered Markdown, so the button opens Cursor's
  `https://cursor.com/install-mcp` page, which opens the same deeplink. The reference's Cursor
  section has the same link and file paths (#8).
- `server.json` for the official MCP Registry (schema `2025-12-11`, server name
  `io.github.seungdori/web-stylebook-mcp`) and the matching `mcpName` in `package.json`. The
  server is not published to the registry yet.
- [docs/listings.md](docs/listings.md): name, description, install configuration, categories,
  tags, logo and screenshot URLs for the official MCP Registry, cursor.directory and mcp.so.
- A test checks that the Cursor links, every `mcpServers` block, the Claude Code plugin and
  `server.json` start the same `npx -y web-stylebook-mcp@latest` command, and that `server.json`
  carries the package version.

### Changed

- `@modelcontextprotocol/sdk` 1.30.0 → 1.32.2 and `zod` 4.4.3 → 4.6.7. These versions fix
  GHSA-6qxp-vccf-f47h, GHSA-22jm-h49p-29qw, GHSA-46jr-4wx8-v453, GHSA-rvq5-wwqv-78pq,
  GHSA-f897-62hf-6gxq and GHSA-6prh-2h8m-c8cw in the SDK, and GHSA-mrhx-c7xc-m3w5 in `zod`. The
  lockfile also moves the SDK's transitive dependencies (`hono`, `@hono/node-server`,
  `body-parser`, `fast-uri`, `ip-address`, `proxy-addr`, `qs`) and the test toolchain (`vitest`
  4.1.12, `vite` 8.3.8) to patched versions. `npm audit` now reports no vulnerabilities. No server
  code changed.
- README images use absolute `raw.githubusercontent.com` URLs, so they also show on npm.
- The visual contract provenance (`visualContract.provenance.source` in the manifest and
  `generated/visual-contract-source.v1.json`) points to https://webstylebook.com. The previous
  repository URL is private and returned 404.
- [RELEASING.md](RELEASING.md) lists every file that carries the version and adds the registry
  publish step.

## [0.15.1] — 2026-11-07

### Added

- One-line skill install. The companion skill moved from `skill/` to `skills/`, where
  `npx skills add seungdori/web-stylebook-mcp` finds it for Claude Code, Codex, Cursor and other
  agents. The repository is also a Claude Code plugin marketplace: the `web-stylebook` plugin
  bundles the skill and this MCP server.
- Tool commands that need no MCP client: `tools`, `schema <tool>`, `call <tool>` (arguments as
  JSON, `-` for stdin, or `--input <file>`, which also accepts the UTF-8 and UTF-16 byte-order-mark
  files Windows PowerShell writes) and `read <uri>`. They run the same server in-process,
  so results match MCP calls exactly. The skill and the `AGENTS.md`/`CLAUDE.md` blocks fall back to
  them when the server is not connected.

### Changed

- Audit verdict precedence, improvement capture/completion eligibility, and CSS custom-property
  resolution now use explicit internal states. Existing verdicts, evidence diagnostics and resolution
  limits are preserved, with regression coverage for recovery and mixed constraints.
- Unknown positional arguments now exit with a usage error instead of starting the stdio server.
- The npm package ships the skill under `skills/` instead of `skill/`.
- The README is now a short page that leads with a measured before/after demo
  ([docs/demo](docs/demo/README.md)). The previous full README moved to
  [docs/reference.md](docs/reference.md) and [docs/reference.ko.md](docs/reference.ko.md), which
  also ship in the npm package.

### Fixed

- Windows checkouts with `core.autocrlf` no longer rewrite the byte-hashed `generated/` and
  `src/visual-canonical/` files, which made visual contracts fail to load from a source build.

- `validate_design_improvement_result` rejects screenshot references assigned to different routes,
  comparison conditions or source snapshots, including reuse across mobile and desktop targets.
  Whole-page screenshots can still be shared by surfaces with matching identities. Invalid outcome
  captures now normalize dependent passing checks to `not-verified` in both JSON and the report;
  visual and preservation checks need both valid outcome captures. A valid after capture can still
  support behavior/accessibility checks when only the baseline is invalid. Failed checks stay failed.
- Improvement reports use the same normalized target ids as validation, so surrounding whitespace
  no longer turns a completed target into a row with missing captures and an unverified outcome.
- Improvement validation version 2 participates in workflow and result hashes. Retrieve a fresh
  plan after upgrading and include both outcome captures in preservation checks. Wire schemas stay
  at v1; unrelated audit plan hashes and the canonical catalog are unchanged.

## [0.15.0] — 2026-11-03

### Added

- Existing-UI judgment now explicitly preserves baseline strengths and compares gains with losses
  in grouping, visible information, continuity and reading comfort. Known regression feedback
  reopens prior improvement claims; working boundaries and subdued reading surfaces are not
  removed by default, and redundant visible speaker labels are not treated as added clarity.
- Default existing-UI execution workflow in `get_design_improvement_plan`: recorded user task and
  target conditions, immutable baseline capture, conditional design judgment, real host edits,
  matched verification and before/after reporting. Existing knowledge-only queries remain supported.
- `validate_design_improvement_result` checks the submitted implementation, capture and verification
  contract and returns `complete`, `needs-work` or `no-change`, actionable remaining work and a
  localized Markdown report. Proposals, missing diffs/captures, mismatched conditions, skipped targets,
  unsupported passes and regressions cannot complete. It does not open artifacts or certify quality.
- `improve-ui` prompt and `webstylebook://workflows/improve-ui` resource; execution/result schemas and
  cross-UI examples ship with the skill. Server instructions and fallback agent fragments default
  improvement requests to actual implementation. Explicit audits remain read-only by default without
  a compulsory questionnaire; new-direction guidance is a separate skill reference.
- Research-backed design foundations for improving existing interfaces: 24 entries across 8 categories,
  48 illustrative applications across 11 UI surfaces, and 30 attributed sources, localized in English,
  Korean, and Japanese. Each entry includes conditional changes, counterexamples, preservation requirements,
  and comparison checks. Source-supported concepts, authored applications, and WCAG criterion levels are distinct.
- `get_design_improvement_plan` retrieves a bounded, deterministic selection with complete text fallback,
  sources, explicit omitted matches, and a matched before/after implementation protocol. New foundation
  index, source, and localized detail resources are exposed through `manifest.designFoundations` with a
  separate content hash. The canonical website catalog remains unchanged. Companion instructions start
  existing-UI improvements from observed tasks and preserve product identity instead of requiring a new style.

### Fixed

- `validate_design_audit_result` checks the target matrix against the plan (#22). A check that names a
  viewport counts only on a target inside it (`mobile-renders-cleanly` ≤390px, `desktop-composition-holds`
  ≥1280px; answer `NOT_APPLICABLE` elsewhere), and `no-horizontal-scroll` needs narrow, medium, and wide
  targets. Planned surfaces and required states without a verified target are reported as warnings.
  `coverage.state` is `full` only when both the submitted slots (`coverage.reportingState`) and the planned
  scope (`coverage.scope`) are; record deliberate gaps in the optional `scopeExclusions` with a reason.
  Plan hashes are unchanged.
- `validate_design_audit_result` rejects verdicts that disagree with their evidence (#23). `NOT_APPLICABLE`
  citing passed, failed, or indeterminate evidence, behavior checks without an `after`-phase outcome, and
  static or `before` evidence from another route become `NOT_VERIFIED`. Route transitions stay valid in
  `input`/`after`/`recovery` evidence, and the optional evidence field `supersedes` records a re-run or
  correction with a reason.
- `compare_page_revisions` compares form fields per form (matched by method and action, then shared
  fields and position) and reports lost radio, checkbox, and select options (RISK) and form buttons
  (FIX_NOW when a form is left without a submit button, otherwise RISK), so dropping them no longer
  passes (#21). Acknowledge intended removals with kind `option` or `control`. The revision ruleset hash
  changes.
- `compose_design_tokens` without `contract` keeps an 8-digit `accentOverride`'s alpha in the contrast
  math: `accentText`, the focus repair, and the warnings use the accent as painted on the returned
  `canvas`, and any other backdrop is flagged for a rendered contrast review instead of a made-up 21:1.
  Hex without `#` is emitted as valid CSS hex (`000000` → `#000000`) (#24). Opaque accents produce
  identical output.
- README examples now match the tool schemas: the improvement plan example used `hierarchy`, which is
  not a design concern, the token example used parameter names the strict schema rejects, and the
  validator call now shows its real `plan` / `expectedPlanHash` / `submission` shape. A new test parses
  both examples in both READMEs against the real code.
- README: added a quick start, Claude Code skill paths, how to get the skill from the npm package, a
  development section, and links to CHANGELOG and SECURITY. Release-only catalog sync steps moved to
  RELEASING.md.
- CHANGELOG compare links now point at tags that exist.

## [0.14.0] — 2026-10-28

### Added

- DESIGN.md export (#17). `compose_design_tokens` takes `format: "design-md"` and returns the direction as a
  [DESIGN.md](https://github.com/google-labs-code/design.md) file (spec version `alpha`) in `content`, with
  `fileName`, `specVersion`, `sections`, `omitted` (left-out sections with the reason), `lossy` (values DESIGN.md
  has no key for: a second color mode, status colors, motion, shadows, typography measure and similar), and
  `sourceHash`. `designMd.tokenPlacement` puts the YAML tokens in the front matter (default) or in a block inside
  each section; `includeProse`, `includeDoDont`, and `includeStructure` switch the localized prose (en, ko, ja), the
  Do's and Don'ts built from the style's bans and banned page patterns, and the page structure; `designMd.productType`
  adds that product type's must-haves. Colors use DESIGN.md names (`primary`, `surface`, `accent`, `on-accent`, …),
  components reference them (`{colors.action-primary}`), and every dimension is px, em, or rem. The server still
  writes no files, the output for the same input is byte-identical, and the other formats and audit plan hashes do
  not change.
- `webstylebook://design-md/{id}` serves one style as DESIGN.md from its pinned visual contract, with optional
  `locale`, `mode`, and `placement` query parameters.
- `compare_page_revisions` checks that a redesign kept what the original page had (#18). It takes the original
  (`before`) and the redesigned (`after`) HTML and CSS and lists the links (normalized href), form fields and their
  labels, form actions and inline handlers, test hooks (`data-testid`, `data-test`, `data-cy`), `scriptSelectors`
  matches, h1–h3 headings, images and figures, `main`/`nav`/`footer` landmarks, visible word count (Korean,
  Chinese, and Japanese by character), and, with `productType`, must-haves that were kept, reworded, or dropped. A
  lost link, field, handler, script hook, or must-have is FIX_NOW, a lost test hook FIX_NOW (minor), and lost
  headings, figures, or landmarks, reworded headings or links, and a redesign that keeps under 60% of more than 80
  words are RISK. `acknowledged` excuses an intended removal when its reason has at least 12 characters. Content
  inventories count visible elements; fields, handlers, and hooks also count hidden ones. `PAGE_LIMITS` apply to
  each side.
- `get_design_audit_plan` and `validate_design_audit_result` accept `revisionPreservation: true`: a plan of only
  the `redesign-kept-<inventory>` checks (in the `structure` and `behavior` groups) that the evidence and results of
  `compare_page_revisions` satisfy as they are. Plans without it keep their checks and hash. The README, the
  companion skill, and the `redesign-with-style` prompt describe the flow: keep the original HTML and CSS before a
  redesign, then run `compare_page_revisions`.

## [0.13.0] — 2026-10-25

### Added

- Product must-haves that a style can't remove (#12). `recommend_design_direction` returns `mustHaves`: the
  elements the resolved product type requires on its main page and the zone each must sit in (`first-screen` or
  `page`), with the rule that a style restyles them but never removes them and that they come before the
  archetype's opening limits. Examples: a commerce product page needs price, variant choice, add to cart, and
  delivery and guarantee details on the first screen; a dashboard needs the current status and what changed; a
  campaign landing page needs a primary action and proof; docs need search and a quickstart. All 14 catalog product
  types have a list (21 must-haves); `other` has none and the result says so. Each candidate's
  `structure.mustHaves` names the style's signature moves that do the same job.
- `audit_page_structure` takes `productType` and reports each must-have as `present`, `missing`, `misplaced` (on
  the page but not on the first screen), or `not-verified`, with `mustHaves.missing` and `mustHaves.misplaced`
  lists, a major finding per gap, and evidence and results for new `structure-must-have-<id>` checks.
  `get_design_audit_plan` and `validate_design_audit_result` accept `productType` with the `structure` group; plans
  without it keep their checks and hash. Detection reads markup, ARIA roles, and visible text in English, Korean, and
  Japanese, and ignores hidden content.
- `webstylebook://structure/must-haves` lists every must-have with its criteria, the zone definitions, and each
  product type's list. `--validate-catalog` checks that every product archetype has a complete, localized list.

## [0.12.1] — 2026-10-25

### Fixed

- `audit_page_structure` no longer passes three common template pages as clean (#11 follow-up):
  - A centered hero whose blob is an inline SVG painted with a `<linearGradient>`, or a decorative image named as a
    blob, is a gradient-blob hero, and that decoration no longer counts as the opening's product visual.
  - Icon feature cards are found when the icon sits inside the title, as in Tailwind UI's `<dt><svg/>Title</dt>`
    lists and `<h3><svg/>Title</h3>` cards.
  - Pages keep their sections when an empty portal root, a toast region, an announcement bar, a skip link, a dialog,
    or a fixed overlay such as a cookie banner or chat widget sits beside the content wrapper. Visually hidden
    elements (the `sr-only` clip, or a skip link moved off-screen until focused) are no longer page sections, and a
    visually hidden brand `<h1>` in the site header no longer becomes the opening.
- Fewer false positives: a fully transparent border is not a faint border, a one-sided divider rule does not make a
  card (Tailwind `border-b` now sets only the bottom border), paginated reviews with numbered or Previous/Next page
  buttons are not a testimonial carousel, a round named portrait is not an icon, and a product image is a blob only
  when it is marked as decoration. Decoration needs both aria-hidden and an out-of-flow or behind layer before it
  stops counting as the opening's product visual, so an aria-hidden demo beside the copy still counts.
- Fewer misses: `color-mix()` is evaluated, so compiled Tailwind v4 `border-white/10` is a faint border; compiled
  `rounded-full` (`calc(infinity * 1px)`) reads as fully rounded again; and an inline-SVG logo row under a heading
  that names customers, clients, or partners is a logo strip.
- Hostile input within the documented limits now stays linear: descendant, general-sibling, and `:has()` selectors on
  deep or wide pages, stray end tags against a deep open stack, thousands of claims or calls to action in one block,
  deep animated chains, claims in separate wrappers, thousands of image rows, implied end tags at a table boundary,
  and selectors with hundreds of classes. A custom-property chain deeper than 64 steps resolves as invalid instead of
  overflowing the stack, `inherit` on a deep page no longer recurses, and selector memos take one byte per element.
  The selector budget is 5,000,000 checks (the 48 specimen pages use at most about 630,000); past it every check is
  reported as not verified, a found pattern and a not-applicable one included.

### Changed

- platform-core's archetype is labelled `authored` with a `departure` note: its specimen opens with the eyebrow stack
  and icon-tile cards that the audit bans, and the guide replaces both.

## [0.12.0] — 2026-10-19

### Fixed

- `recommend_design_direction` no longer returns a wall of ties for a realistic brief (#6). On the README brief
  (SRE monitoring dashboard, calm and technical, high density, daily use, avoid cyberpunk) five styles scored
  exactly 0.91 and the order among them was decided by a hidden calmness rank and the style id. Four things caused it:
  every factor was a membership test capped at 1.0, so any style whose facet lists contained the request earned full
  credit; the task factor was a constant 0.5 because "monitoring" and "watched" did not match the `monitor` tag;
  `bestFor` and `avoid` distance were never read; and nothing weighted how specific a style's claim was.
- Task tags are now matched on inflected forms (`monitoring`, `watched`, `reading`). Tasks the caller states in
  `primaryTasks` win over words in the description, which only fill the gap when no stated task names a task. Product type
  and tone inference are unchanged.
- An unknown product type (omitted, or `other`) is neutral for every style. Before, the one style that lists `other`
  among its product types beat all others for any brief without a usable `productType`.
- Ties are judged on the displayed score across every surviving style, so `candidateLimit: 1` can no longer hide a tie
  with the runner-up.

### Changed

- Scoring is graded and specificity-aware. A style that claims more product types, task strengths or density and usage
  levels earns less from each hit; the catalog's hand-picked primary styles for a product type count as a full product
  fit; the order of a style's tones and of the requested `tone` array is weighted; unlisted tasks count as unknown instead
  of a miss; `bestFor` and `notIdealFor` are read against the brief; a style close to an avoided one loses up to 0.12; a
  heavier motion and maintenance load costs frequent-use briefs up to 0.06. The hidden calmness rank is gone. Only an
  exact tie falls back to the style id, and that tie is reported.
- Scores and candidate order change for most briefs. Clients that pinned a score or a rank should refresh them.
  The input schema and every existing output field are unchanged.
- The `tone` array is now read in priority order, so list the most important tone first.
- `bestFor` and `notIdealFor` are matched against Latin-script words of `productDescription`, `audience` and `primaryTasks`
  with no synonym table, so write the catalog's wording ("education", not "learning"). A `bestFor` entry earns full credit
  for two or more shared distinctive words, or for one shared word that does not merely name a kind of product ("dashboard",
  "developer"; the product-type factor already scores those), and half credit otherwise. A `notIdealFor` entry counts only
  when the brief repeats the whole phrase or shares two or more of its distinctive words, and a phrase that names a tone,
  density, usage or trust level and would shrink to one common word without it is left to those factors. Generic words such as "app" and "tool" never change `bestFor`
  credit. Korean and Japanese briefs still get every other signal.
- `confidence` is never `high` when the product type is `other`.
- The server instructions and the companion skill tell agents to build from `candidate.structure` and to run
  `audit_page_structure` before claiming completion. Plans requested without `includeGroups` are unchanged, because
  `structure` is not a default group. Existing input schemas only gained optional values.

### Added

- Structural guidance for all 48 styles (#11). Tokens alone only recolored the default SaaS template, so every
  direction now carries `structure`: a layout archetype (hero composition, grid rhythm, section order, density, and
  type-scale use) and two or three buildable signature moves, each with its purpose and the jobs it can do on a page.
  The guidance was written from each style's specimen page, blueprint, and catalog entry; the density and type-scale
  numbers are read from the visual contract at runtime. Where an archetype breaks from its specimen (nine styles,
  mostly to avoid the specimen's own centered opening), the guide is labelled `authored` and its `departure` says why. `structure` is a new field on every
  `recommend_design_direction` candidate (archetype, moves with their purpose and jobs, banned pattern ids) and on
  `webstylebook://styles/{id}`, which adds each move's build steps and each ban's detection criteria. The `compose_design_tokens` result (legacy and contract mode) gets a compact `structure` reference (style
  id, resource URI, move ids) so that its largest result stays inside the 48 KB benchmark budget, and its text output
  prints the hero composition, section order, and moves.
- Banned patterns with machine-checkable criteria. Nine global patterns: a centered hero over a gradient blob, an
  all-text centered stack, a stock-photo hero, a logo strip, a generic "trusted by" band, icon feature cards, a
  testimonial carousel, a generic closing CTA banner, and the page skeleton they form. Each style adds one to three
  bans from a rule library of 19 detectors (corner radius, blurred or hard shadows, gradient fills, glass blur, glow,
  centered copy, unguarded motion, accent hue count, canvas tone, text on gradient or glass, nested surfaces, icon
  tiles, faint borders, typeface, imagery, crowded grids, and more), each grounded in the style's catalog constraint,
  visual-contract value, or specimen. A style whose identity needs a global pattern says so: `fusion-soft-inflate`
  allows its photographic plates.
- `audit_page_structure`, an 11th tool. Pass the built page's HTML and CSS text (the server still reads no files) and
  an optional `styleId`; it parses the markup, resolves the cascade, understands Tailwind utility classes, and reports
  each banned pattern with its location, observed values, and replacement: the chosen style's signature moves for the
  same job, its hero composition, or its section order. It also returns `evidence` and `results` shaped for
  `validate_design_audit_result`, plus a ruleset hash and an input hash. Evidence ids carry the `targetId`, so runs at
  several viewports validate together. A page is `clean` only when every check ran and found nothing; a stylesheet
  that needs more selector matching than the audit allows reports its absences as not verified instead of passing.
- An opt-in `structure` group for `get_design_audit_plan` with one automated check per banned pattern. The audit
  prompts include it in visual coverage.
- `webstylebook://structure/banned-patterns` and a `structure` block in the manifest. `--validate-catalog` now fails
  when a catalog style has no structure guide, when a ban cites a constraint or value the catalog does not have, or
  when two styles' guidance is near-identical.
- `ranking` on the `recommend_design_direction` result (optional, absent when only one style survives): `winner`,
  `runnerUp`, `gap`, `tied`, `reasonCodes` and a short localized `explanation` of why #1 beat #2, or `TIED` when they
  score alike at the displayed precision. The text fallback prints the same sentence.
- `useCase` in each candidate's `scoreBreakdown`.
- `tests/fixtures/recommend-briefs.v1.json`: fifteen realistic briefs with an expected top-1 (or top-2 set) and a
  minimum score gap, plus ranking, tie, invariant and README-example tests.

## [0.11.1] — 2026-10-13

### Fixed

- `v0.11.0` was tagged, but the publish workflow failed canonical catalog byte parity, so 0.11.0 was never published to npm.
- Regenerated the canonical snapshot from website commit `b6771f98480eabbe3dc602ab7c5dfd665d338178` and copied `generated/catalog.v1.json` and `generated/manifest.v1.json` together. Catalog version stays `0.10.1`, content hash `sha256:33f3638c2fec095af63918f11e2c06d37127dd590bc5fdcc09ec6d66d0df4327`, with 48 styles and 57 state recipes.
- Restored `generated/visual-contracts.v1.json` and its provenance hash from that same generation. The portable resolver sources remain byte-identical to the website revision.

## [0.11.0] — 2026-10-12

### Breaking

- Calls that omit `contract` now emit authored shadows from the pinned visual contract.
  `brutalist-grid` and every other bundled style no longer receive the generic soft shadow
  `0 1px 2px rgba(0,0,0,0.06)` / `0 4px 12px rgba(0,0,0,0.10)` / `0 12px 32px rgba(0,0,0,0.16)`
  unless that exact value is what the style authored.
- Editorial styles and monospace-led styles now emit authored display, body, and mono font
  families instead of the style-family `tokenDefaults` fonts. This includes `editorial-silence`,
  `mono-type`, `brutalist-grid`, and the other editorial or mono-led styles in the catalog.

### Migration

- The `compose_design_tokens` input and the `DesignTokens` field names are unchanged. `contract`
  requests, `secondaryStyleId` accent-only overlay, explicit density, and the legacy type scale,
  line-height, color, spacing, radius, and motion behavior are unchanged.
- Clients that depended on the generic soft shadow or on family fonts for an editorial or
  monospace-led style need to pin those previous strings themselves. Pass `contract.schema`
  `webstylebook.visual.v1` when the full authored specification is required.

### Added

- Pinned website parity fixtures for `brutalist-grid`, editorial, and mono styles, compared
  locally with no network access at test time. The fixture source is website commit
  `b6771f98480eabbe3dc602ab7c5dfd665d338178`.
- Deterministic `webstylebook.audit-plan.v1` identities containing the catalog version, catalog
  content hash, and a stable plan hash.
- `validate_design_audit_result`, a read-only audit-result contract validator for target coverage,
  durable evidence references, required evidence types, verdict applicability, and contradictory
  evidence. It returns normalized verdicts plus content-addressed evidence/result hashes without
  reading artifacts or judging visual quality.
- Regression coverage for complete, incomplete, contradictory, stale, and honestly unverified audit
  result submissions.
- A reproducible 14-case audit-contract quality benchmark comparing legacy pass-through verdicts
  with normalized results. The benchmark raises labeled verdict accuracy from 28.57% to 100% and
  reduces false PASS results from 9 to 0 while explicitly excluding subjective visual-judge claims.
- `docs/issue-1-status.md`, an acceptance audit of canonical visual-contract fidelity.

### Changed

- The package version was set to `0.11.0` and the bundled catalog version string was rewritten to match. That tag was not published. 0.11.1 restores canonical catalog version `0.10.1`. The catalog schema stays v1.
- Design workflows now submit one result per planned check/target after inspecting the real UI.
  Missing result slots are materialized as `NOT_VERIFIED`, and `valid` is explicitly contract
  validity rather than an overall design-quality score.

## [0.10.1] — 2026-10-01

### Fixed

- Synchronize the website's Korean/Japanese heavy display font fallback metadata with
  the portable resolver, preserving Black Han Sans and Dela Gothic One across every
  token format while keeping ordinary body and English font behavior unchanged.
- Include `fontSources.ts` in the MIT source allowlist and SHA-256 provenance, and
  preflight the complete import/license boundary before writing synchronized files.
- Update the pinned canonical catalog/manifest/visual artifact together and verify
  website, static handoff and MCP parity for all 48 styles and supported locales/modes.

### Release source

- Website source: `b6771f98480eabbe3dc602ab7c5dfd665d338178`.
- Package/server and canonical catalog version: `0.10.1`; catalog schema remains v1.
- No font binaries, browser font loader or website UI are added to the npm package.
- Live repeated AI-output comparisons remain not run.

## [0.10.0] — 2026-09-22

### Added

- Opt-in canonical visual contracts on `compose_design_tokens` through
  `contract.schema` `webstylebook.visual.v1`, with optional library `contentHash`
  and per-style `revision` pins. The approved artifact and portable MIT resolver
  ship inside the package. A missing pin or schema fails closed, with no runtime
  request to the website.
- Contract results add `contract`, `visualContract`, and inert `repairProposals`.
  JSON, CSS variables, TypeScript, and Tailwind keep role typography, including
  line-height, and keep explicit `none` and `0` values. Non-scalar component
  pairs stay in the companion instead of being dropped.
- `docs/visual-contract-rollout.md` records resolution order, format limits,
  provenance, and the reviewed startup and size budgets.

### Changed

- An explicit `density` of `compact` or `comfortable` now sets row and gutter
  even when the style family already has density tokens. Omitting `density`
  still keeps that family density, including extra keys.
- Legacy CSS includes `--line-height-*`. The legacy Tailwind theme includes
  `lineHeight`, and `colorMode: "both"` also emits a complete per-mode `themes`
  object.

### Unchanged

- A call that omits `contract` keeps the previous light-mode default, family
  font starting points, generic shadows, and accent-only `secondaryStyleId`
  overlay. A contract request rejects `secondaryStyleId` rather than treating
  it as typography or full-style mixing.

## [0.9.0] — 2026-08-31

Not tagged or published to npm; these changes first shipped in 0.10.0.

### Added

- A bundled, attributed library of 520 high-completeness real-world design references, with
  normalized palette, typography, spacing, surface, layout, and motion observations. Upstream
  screenshots and brand assets remain excluded.
- `search_design_references`, a deterministic and bounded text/category/tag search that returns
  concise English, Korean, or Japanese observations and reference resource links.
- `get_design_reference`, returning one localized full reference with tokens, source revision,
  CC BY 4.0 attribution, adaptation notice, and original-site rights notice.
- `webstylebook://references` and `webstylebook://references/{id}` read-only resources.

### Changed

- Extended the design workflows to consult a small set of attributed real-world examples without
  treating their screenshots, copy, typefaces, brand assets, or visual identity as reusable assets.
- Updated the canonical catalog snapshot, runtime validation, manifest counts, and package version
  to 0.9.0.

## [0.8.0] — 2026-08-12

### Changed

- Replaced an over-specific content check with a domain-neutral contract for matching material claims,
  conclusions, and recommendations to their support and expressed certainty.
- Generalized copy review around information value, task relevance, contextual specificity, and
  evidential support. The canonical rules no longer encode a particular content domain or example.
- Renamed the corresponding stable check ids to `copy-matches-claims-to-support` and
  `avoid-unsupported-claim-as-established`.

## [0.7.0] — 2026-08-12

### Added

- Three content-audit checks for supported claims, concrete and specific copy, and visual prominence
  proportional to information value and support.
- Anti-pattern contracts for unsupported claims, abstract consultancy filler, and vague or
  weakly supported claims used as oversized visual centerpieces, with localized remediation.

### Changed

- The general design-audit prompt, server instructions, and companion skill now test support,
  contextual specificity, and proportional emphasis for prominent user-facing strings. A lack of
  internal jargon no longer counts as sufficient evidence of good copy.
- Copy rewrites must not invent evidence, facts, or next steps merely to sound useful.

## [0.6.0] — 2026-08-12

### Added

- A four-check `content` audit group for audience-language copy, meaning-before-method hierarchy,
  pseudo-precision, and task-relevant prominence. The checks are contextual: cards, statistics,
  navigation, and disclosures remain when they support the primary user task.
- Audit-scope and change-depth inputs for the `audit-design-direction` prompt. When omitted, the
  workflow asks the user before inspecting or modifying an implementation.

### Changed

- The companion skill and fallback agent fragments now inspect actual visible strings, preserve
  factual caveats, and provide before/after rewrites when content is in scope.
- Commit, push, release, and deployment are explicitly kept outside inferred audit or implementation
  scope.

## [0.5.1] — 2026-08-08

### Changed

- Reframed the motion-and-preference principle around a plain cause-to-result question rather than
  abstract easing terminology, with complete English, Korean, and Japanese guidance.
- Updated the bundled canonical catalog snapshot so MCP plans return the same clearer motion
  contract now shown on webstylebook.com.

## [0.5.0] — 2026-08-08

### Added

- Three independently authored visual-design principles for claim-adjacent evidence,
  navigation semantics, and purposeful iconography, with source references to The Crit,
  Primer, and Linear.
- Source metadata in the visual-design-principle contract, planner structured output,
  localized text fallback, and the website field guide.
- Three structured audit checks for navigation semantic drift, proof-free polish, and
  decorative iconography.

### Changed

- Strengthened attention, depth, and progressive-fidelity guidance with reversible
  before/after comparison, chrome hierarchy, separator inventories, and stress views.
- Expanded the canonical catalog to 25 visual design principles and 41 audit checks.

## [0.4.0] — 2026-08-08

### Added

- `get_design_audit_plan`, a deterministic, localized audit planner that returns stable check ids,
  severity, applicability, automation level, required evidence, remediation, selected-principle
  checks, state coverage, and a five-state verdict contract including `NOT_APPLICABLE` and
  `NOT_VERIFIED`.
- 38 structured audit definitions in the canonical catalog, covering every existing verification
  item and anti-pattern exactly once without changing the website handoff's legacy text shape.
- `webstylebook://policies/audit-checks` for clients that need the language-neutral audit metadata.

### Changed

- The companion skill and audit prompts now use the compact audit planner instead of loading both
  full three-language policy resources. They require actual rendered/code/interaction evidence and
  prohibit inferring `PASS` from an implementation summary.
- Design and UX principle planners accept `matchMode: "all-selectors"` for strict intersection
  filtering. Audit prompts use it so the near-universal `validation` phase no longer widens a
  targeted concern/outcome + surface query to almost the whole catalog.
- Audit prompt inputs are bounded and structured, and no longer re-fetch principle detail resources
  already present in planner output.
- Updated `@modelcontextprotocol/sdk` to 1.30.0 and refreshed its dependency tree; the release now
  passes `npm audit` with no findings.

## [0.3.0] — 2026-07-28

### Added

- **A closing gate for the principle catalogs.** `get_design_principle_plan` and
  `get_ux_principle_plan` are only half the story if nothing checks that their output was used, so
  `webstylebook://policies/verification` carries a `principles` group (4 items, en/ko/ja) the
  end-of-workflow self-audit walks. Each selected design principle must
  appear in `design.md` with the placement decision it produced *and* its observable verification
  check; each selected UX principle must keep its caution and its `strong` / `contextual` /
  `contested` label, with no contextual or contested principle restated as a law; each recorded
  check must actually have been run against the built UI with the outcome written down; and no
  principle may be applied at the cost of accessibility, safety, informed consent, or truthful
  feedback.
- **`principle-as-decoration` anti-pattern.** Names the two mirror failures — listing principle
  names in the brief without the placement decision, caution, or observed check, and overclaiming by
  restating a contextual/contested principle as a law to end a design argument that real content,
  real tasks, and non-happy-path states should settle.
- **`opening-earns-its-frame` design principle** (22nd entry). The project's most opinionated
  guidance — derive the centerpiece, enumerate three structurally-different openings, run the
  furniture-check — existed only as prose in the skill and policies, so `get_design_principle_plan`
  could never surface it. It is now a first-class catalog entry with placement, apply, verify, and
  caution guidance, cross-linked to `aesthetic-usability-effect`, `selective-attention`, and
  `von-restorff-effect`.
- **Weak-selector guidance on both principle plans.** `phase: validation` is carried by every UX
  principle and all but one design principle, so a query built from it matched almost the whole
  catalog while reading like a targeted filter. When a selection covers ≥90% of the catalog, the
  plan now leads its `guidance` with a localized note saying the selectors did not narrow anything
  and the result is relevance ranking — narrow by concerns/outcomes or pass explicit `principleIds`.
  The threshold deliberately flags no-op selectors only: a broad-but-ranked query (a rare outcome
  paired with a common surface) stays quiet because its ranking does real work.
- `phaseTags` on the compact `webstylebook://principles` and `webstylebook://design-principles` list
  resources. `phase` is a first-class tool selector, so browsing the list without it forced a detail
  fetch per entry just to pre-filter.
- A separate visual-design-principles domain with 22 independently authored placement,
  application, verification, and misuse guides across intent and iteration, semantic hierarchy,
  adaptive layout and density, localization, tokens and themes, accessible interaction, and
  complete states and recovery.
- `get_design_principle_plan`, `webstylebook://design-principles`,
  `webstylebook://design-principles/{id}`, and the `audit-design-principles` prompt. Visual craft
  guidance stays separate from evidence-labeled behavioral UX principles.
- A modernized, task-oriented taxonomy with first-class responsive reflow, localization,
  multi-input operability, semantic tokens, recovery, and motion-preference guidance.
- A first-class UX-principles catalog with 23 independently written application guides,
  explicit evidence confidence, cautions, source attribution, and English/Korean/Japanese
  output. The catalog links to Laws of UX and primary or authoritative references without
  copying the source site's prose, illustrations, or layout.
- `get_ux_principle_plan`, a deterministic selector that turns outcomes, surface, design
  phase, or explicit principle ids into a small apply-and-verify plan. Principles are treated
  as contextual decision prompts; accessibility, safety, consent, and truthful feedback win.
- `webstylebook://principles` and `webstylebook://principles/{id}` resources, plus the
  `audit-ux-principles` workflow prompt.
- **Anti-formulaic-opening guidance with teeth.** A new "The opening — the one thing, not a hero"
  section in the skill replaces the buried "don't default to the formulaic hero" one-liner with a
  forcing function (derive the centerpiece from the product; enumerate three structurally-different
  openings, ≥1 with no running-text column) and a **furniture-check**: the disease is not two columns
  — strong products put copy beside a visual — it is *generic furniture*. A two-column opening passes
  only when the visual is a **bespoke demonstration of the product's core mechanic** (nonsensical if
  pasted onto another product); a stock photo / abstract blob / generic card fails, and a decorative
  seam bridging the columns does not launder a generic visual. The all-text centered-stack and
  giant-word defaults are out too, and opening prose is capped at a headline + one short line + one
  action. Wired into workflow steps 3 (candidates must differ in opening structure), 6 (per-screen),
  and 9 (self-audit), and mirrored in the on-init server instructions and the CLAUDE.md / AGENTS.md
  fragments.
- New catalog policy: a `formulaic-opening` anti-pattern and a layout verification check (the
  opening's visual is a bespoke product demonstration, not generic furniture, and the copy column is
  not the full quartet), so the self-audit enforces it regardless of whether the skill is installed.
- **"Kill the AI headline cadence" rule.** Names the other recurring tell — the evocative, abstract
  noun-phrase fragment headline with one word italicized in the accent color, repeated on every
  product. The headline must be specific to the product (paste-test: it couldn't sit on a competitor
  by swapping a noun) and vary its form + emphasis each time; no house voice. Added to the skill's
  opening section, the Rules, the on-init instructions, the CLAUDE.md / AGENTS.md fragments, and as an
  `ai-headline-cadence` catalog anti-pattern + a style-fidelity verification check. The guidance is
  described abstractly — no generated example phrases are baked in (a regression test guards this).
- Codex setup documentation for `codex mcp add`, `config.toml`, `.agents/skills`, and
  `AGENTS.md` fallback instructions.
- MCP server `instructions` so Codex and other clients receive the intended design workflow
  during initialization.
- An explicit direction-approval gate in the companion skill: open-ended UI work should present
  2-3 candidate directions and wait for user approval before final component/system implementation.
- A scope & detail-confirmation step after the direction is approved: confirm deliverable, stack,
  real content/data, and target environment (don't silently assume) before building. Reflected in
  SKILL.md, the CLAUDE.md/AGENTS.md fragments, and the on-init server instructions.
- A short intake before composing candidate previews: ask whether the user has image/brand assets
  (or should source license-free samples, e.g. Unsplash) and anything to emphasize.
- Stronger active-composition guidance: the chosen style is a starting tone, not a layout mold —
  compose the components the brief needs and adapt the style to fit, never a generic "page in style X."
- `publish.yml` GitHub Actions workflow: build + test + publish to npm on a `v*` tag (with provenance).

### Changed

- The skill and both agent fragments route the self-audit through the new `principles` group, and
  the `design.md` skeleton in `skill/CLAUDE.md` / `skill/AGENTS.md` now names the selected
  visual-design principles (with placement + verification) and UX principles (with cautions +
  evidence confidence) explicitly, matching `SKILL.md`. Both fragments also point at
  `webstylebook://design-principles/{id}` and `webstylebook://principles/{id}` for selected entries.
- **`landing-page` is a first-class surface in both catalogs.** The skill leads with the landing
  surface, so `surface: 'landing-page'` has to do real work rather than collapsing to the `global`
  fallback: 11 of 23 UX principles (`von-restorff-effect`, `selective-attention`, `hicks-law`,
  `choice-overload`, `jakobs-law`, `mental-model`, `serial-position-effect`, `chunking`,
  `cognitive-load`, `law-of-proximity`, `aesthetic-usability-effect`) and 10 of 22 design principles
  are tagged for it — chosen where a landing page is a genuine headline use case, not blanket-tagged.
- The `design-product` prompt enumerates every `design.md` section instead of pointing at a "full
  brief skeleton" that exists nowhere in the catalog — prompt-only clients are now self-contained.
  `audit-design-direction` walks the verification groups including `principles`, and names the two
  dedicated principle audits.
- The skill and both fragments state plainly that the three audit prompts are **user-invoked slash
  commands, not callable tools**, so the agent runs the inline audit itself rather than deferring to
  a prompt it can never reach.
- `webstylebook://manifest` now lists domains in the canonical `CATALOG_DOMAINS` order, matching
  `generated/manifest.v1.json` (previously `design-principles` and `principles` were swapped).
- Both README diagrams show all six tools, and the without/with table gains craft and
  UX-evidence rows.
- Bundled catalog snapshot: `sha256:c20eab85…`.

### Fixed

- Design-principle wiring had no regression test, unlike UX principles — `get_design_principle_plan`
  could have been dropped from `SKILL.md`, `CLAUDE.md`, and `AGENTS.md` with the whole suite still
  green. Added the mirror-image coverage plus locks on the new verification group and anti-pattern.
- Neither fragment pointed at `webstylebook://design-principles/{id}` or `webstylebook://principles/{id}`,
  so a skill-less host had no instruction to read the selected entries at all.
- Test coverage 144 → 164, locking every fix above: phaseTags on both list resources, the
  weak-selector note (including its ko/ja wording and the cases that must *not* trigger it),
  landing-page coverage floors, the opening principle's reachability from a real query and its
  cross-link integrity, the enumerated brief in `design-product`, and manifest domain parity.
- Runtime and package-lock metadata now match the published package name and `0.3.0` version.

## [0.1.1] — 2026-06-23

### Fixed
- Recommendation: a constraint like `reduced-motion-required` no longer cross-matches
  `high-contrast-required` (shared word "required"), which had wrongly hard-rejected 16 styles.
- Tokens: on-accent label color uses true black, so mid-tone accents meet WCAG AA on the primary
  action; `checkContrast` now compares the unrounded ratio (a 4.4955 case no longer rounds to pass).
- `compare_design_directions`: an unknown style id returns `STYLE_NOT_FOUND` with near-miss suggestions.
- `--validate-catalog` recomputes the content hash and checks all entity references (motion,
  components, product archetypes, style families), not just styles + recipes.

### Added
- `errorCodes` and `resourceUriTemplates` in the manifest resource.
- A contrast warning when the accent is too low against the canvas for non-text UI use.
- Task tags (triage, checkout, communicate, upload, schedule) backed by style strengths.
- `tests/audit-regression.test.ts`.

### Removed
- Vestigial `UNSUPPORTED_LOCALE` error code (unreachable — locale is a closed enum).

## [0.1.0] — 2026-06-22

### Added

- Initial release. MCP server (stdio) with four deterministic compute tools:
  `recommend_design_direction`, `compare_design_directions`, `get_ui_state_plan`,
  `compose_design_tokens`.
- Catalog resources (`webstylebook://…`) and ready-made prompts.
- Companion skill (`skill/`) that tells the agent when to call the tools and how to use the results.
- Bundled Web Stylebook catalog snapshot: 48 styles, 20 components, 5 surfaces,
  57 UI-state recipes, 29 motion profiles, 14 product archetypes.
- Output localization in English, Korean, and Japanese.
- Fully offline at runtime: no API key, no model call, no network, no filesystem access.

[Unreleased]: https://github.com/seungdori/web-stylebook-mcp/compare/v0.16.0...HEAD
[0.16.0]: https://github.com/seungdori/web-stylebook-mcp/compare/v0.15.1...v0.16.0
[0.15.1]: https://github.com/seungdori/web-stylebook-mcp/compare/v0.15.0...v0.15.1
[0.15.0]: https://github.com/seungdori/web-stylebook-mcp/compare/v0.14.0...v0.15.0
[0.14.0]: https://github.com/seungdori/web-stylebook-mcp/compare/v0.13.0...v0.14.0
[0.13.0]: https://github.com/seungdori/web-stylebook-mcp/compare/v0.12.1...v0.13.0
[0.12.1]: https://github.com/seungdori/web-stylebook-mcp/compare/v0.12.0...v0.12.1
[0.12.0]: https://github.com/seungdori/web-stylebook-mcp/compare/v0.11.1...v0.12.0
[0.11.1]: https://github.com/seungdori/web-stylebook-mcp/compare/v0.11.0...v0.11.1
[0.11.0]: https://github.com/seungdori/web-stylebook-mcp/compare/v0.10.1...v0.11.0
[0.10.1]: https://github.com/seungdori/web-stylebook-mcp/compare/v0.10.0...v0.10.1
[0.10.0]: https://github.com/seungdori/web-stylebook-mcp/compare/v0.8.0...v0.10.0
[0.8.0]: https://github.com/seungdori/web-stylebook-mcp/compare/v0.7.0...v0.8.0
[0.7.0]: https://github.com/seungdori/web-stylebook-mcp/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/seungdori/web-stylebook-mcp/compare/v0.5.1...v0.6.0
[0.5.1]: https://github.com/seungdori/web-stylebook-mcp/compare/v0.5.0...v0.5.1
[0.5.0]: https://github.com/seungdori/web-stylebook-mcp/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/seungdori/web-stylebook-mcp/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/seungdori/web-stylebook-mcp/compare/v0.1.1...v0.3.0
[0.1.1]: https://github.com/seungdori/web-stylebook-mcp/releases/tag/v0.1.1
[0.1.0]: https://www.npmjs.com/package/web-stylebook-mcp/v/0.1.0
