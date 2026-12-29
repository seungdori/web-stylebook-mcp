# New page or new visual direction

Read this for a new build or an explicitly requested new visual direction. The existing-UI workflow in
SKILL.md takes precedence for fixes.

**A style is a look, not a layout.** It says how things appear: color, type, surface, shape, space,
motion, imagery. It never says what the page opens with, in which order things come or where they sit.
Two products in one style should come out as two different pages, and neither should resemble the style's
page on the website. Change its colors, fonts and values freely when the product calls for it.

## Workflow

1. **`start_ui_design`** — pass the product context (productType, tone, density, usageFrequency,
   trustSensitivity, constraints, avoid) and `pageRole`, once per page. It returns the top three
   directions, the chosen style's `look` and how to build it in CSS, six `moods` it can have, the
   page's must-haves, fonts with loading code, a photo plan, a copy brief and the `next` calls with
   their arguments. The direction is evidence; *you* pick using product context. Pass `styleId` to
   build with another style.
   - `recommend_design_direction` lists every scored candidate with reason codes, the rejected styles,
     secondary pairings and each candidate's look in one line. `compare_design_directions` puts 2–4 of
     them side by side.
   - `mustHaves` lists what this kind of page needs and the zone each sits in, whatever the style: a
     product page needs price, variant choice, add to cart and delivery details on the first screen.
2. **Settle what you cannot know.** For an open-ended request, ask one short set of questions: which
   images or brand assets exist (or whether credited stock photos are fine), what to emphasize, which
   content and data are real, and the stack. Then show 2–3 directions as distinct pages and let the user
   pick. When the user already chose, or asked you to just build, state your assumptions and build.
3. **Write the scene, then build it.** Take a mood, mix two, or make your own. In two or three
   sentences, write the scene that fills the screen when the page opens, made of this product's own
   things. Each mood has two scenes as examples. Build that first. On a page people work on or read, the
   work or the text is the scene, and the mood lives in its colors, type, lines and states.
   - `search_design_references` and `get_design_reference` give a few attributed real-world examples.
     Record attribution and rights. Borrow structure and measured tokens, never screenshots, brand assets, copy, typefaces or visual
     identity.
   - `get_ui_state_plan` lists the states of each surface that loads data or takes input. Honor its
     `mustNot` entries, such as losing what the user typed.
4. **`compose_design_tokens`** — once the scene stands, with its mood and the colors it uses in
   `overrides.colors`. It matches the rest, warns about contrast and says how to build the look in CSS
   (`techniques`). `webstylebook://styles/{id}` has the measured values. For a standard file that other
   agents read, call it with `format: "design-md"` and the same `productType` in `designMd`, and save
   `content` as `DESIGN.md`; tell the user what `lossy` lists.
5. **Look at the page and fix it.** Open it at a phone and a desktop width, after the fonts load. Fix
   what looks wrong, what a visitor could not read, find or do, and what does not work. Keep the idea the
   page is built on.
6. **`audit_copy`** once on the rendered HTML, for what a picture does not show: template lines and
   numbers without a source. Then report what you built and what you did not check.

That is the whole default. The measured audits below are for a review.

## When the user asks for a review

1. `get_design_audit_plan` with `styleId`, `surfaces`, `locale`, and in `includeGroups` the groups that
   fit the request (`structure`, `copy`, `assets`, `craft`, `interaction-states` and `themes` are answered by the audit
   tools). A list replaces the default groups, so name them too for a full review.
2. Collect evidence for every returned check from the rendered UI, source and interactions:
   - `audit_page_structure` on the rendered HTML and CSS, with the same `styleId` and `productType`.
     A generic pattern is an observation: judge it against the page's task. A missing must-have is a
     defect.
   - `audit_rendered_craft` with the craft probe (`webstylebook://craft/probe.js`) at a phone and a wide
     width. A value inside its band is not a claim that the page is beautiful.
   - `audit_rendered_checks` with the same probe at three widths and your screenshots, for overflow,
     text contrast and keyboard focus. For the `themes` group, call it again with only the `theme-*` checks,
     on those renders and on a dark and a forced-colors one (up to five measurements).
   - `get_design_principle_plan` and `get_ux_principle_plan` with `phase: "validation"`. They check what
     you built and do not decide it. Keep the evidence confidence labels.
3. `validate_design_audit_result` with the exact plan query, `expectedPlanHash`, a target for each
   inspected screen and one result per check. Missing evidence is `NOT_VERIFIED`, never `PASS`;
   `valid: true` means the result contract is complete, not that the design passed.

The prompts `audit-design-direction`, `audit-design-principles` and `audit-ux-principles` are slash
commands the user can run for a deeper pass.

## What makes a page belong to its product

- **Start from the one thing.** Name the most important object, action or feeling here and build the
  first screen around it. If the opening would sit just as well on another product, look for what only
  this one can show.
- **Tokens are not a design.** The same layout in new colors is a recolor. Compose each page from its
  own content.
- **Write the headline for this product.** If it still works after swapping one noun for a competitor's,
  say something more specific.
- **Do not invent.** Leave out metrics, reviews and claims that did not come from the user or the
  product. Pick trust signals by what this audience weighs: for a patient, the doctors, hours and
  location, not cipher names.
- **States belong to the component.** Do not let a context selector (`nav a:hover`) override a
  primitive's own hover, focus or disabled state.
- **A redesign keeps what worked.** Save the original HTML and CSS first and clear
  `compare_page_revisions` findings, or acknowledge each with a reason.

For a product with several screens, write `design.md` first: intent, audience, the chosen direction and
why, mood and scene, type and color decisions, the states to cover, and open questions.

The copy rules are in SKILL.md under *User-facing copy — meaning before machinery*. The MCP is the source
of design knowledge: read the live resources instead of copying its catalog here.
