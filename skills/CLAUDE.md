## Web Stylebook: call `mcp__web-stylebook__start_ui_design` (plugin: `mcp__plugin_web-stylebook_web-stylebook__start_ui_design`) before writing UI code

Before you write HTML, CSS, JSX or other UI code for a new page or screen (landing page, dashboard,
docs, settings, product page, form), call `start_ui_design` once with the product context and
`pageRole`. If tools are listed by name only, load it first: ToolSearch with the query
`start_ui_design` finds it under either name. For dashboards and charts, use it with your chart skill.

Without MCP, run the same tools from a shell: `npx -y web-stylebook-mcp@latest call <tool> --input
args.json` (`tools` lists them, `schema <tool>` shows the arguments, `read <uri>` opens a resource).

### New page or screen

1. **`start_ui_design`** returns the direction, the chosen style's `look` (color, type, surface, shape,
   space, motion, imagery and how to build it), six `moods` the style can have, each with two scenes and
   a few colors, the product's `mustHaves` with their zones, fonts with loading code, a photo plan, a
   copy brief and the `next` calls with their arguments. The direction is scored evidence: keep it or
   pick another with a reason (`recommend_design_direction` and `compare_design_directions` show more).
   A style is a look, not a layout: do not rebuild the style's page on the website. Take a mood, mix
   two or make your own, write the scene that fills the screen when the page opens, in two or three
   sentences and made of this product's own things, and build that first. Read
   `webstylebook://styles/{id}` for exact values. A must-have holds whatever the style, and a
   first-screen must-have has to be visible before scrolling. Credit each stock photo as the photo plan
   says; with no fitting photo, leave the slot out.
2. **`compose_design_tokens`** once the scene stands, with the arguments from `next`, the mood and the
   colors the scene uses in `overrides.colors`. Obey its contrast warnings.
3. **Look at the page and fix it.** Cover the `get_ui_state_plan` states on each surface that loads data or
   takes input. Open the page at a phone and a desktop width, and fix what looks wrong, what a visitor
   cannot read, find or do, and what does not work. Keep the idea the page is built on.
4. **`audit_copy`** once on the rendered HTML with the same `locale` and `productType`, for template lines
   and numbers without a source.

That is the whole default. **When the user asks for a review**, call `get_design_audit_plan` with the
groups that fit (`structure`, `copy`, `assets`, `craft`, `interaction-states` and `themes` are answered by
`audit_page_structure`, `audit_copy`, `audit_rendered_craft` and `audit_rendered_checks`, which also answers
overflow, contrast and focus), use `get_design_principle_plan` and `get_ux_principle_plan` with
`phase: "validation"`, and submit real evidence to `validate_design_audit_result`. Missing evidence is
NOT_VERIFIED, and `valid` describes contract validity, never design quality. UX principles are contextual
decision prompts, not universal laws; design principles are a craft review rather than a fixed recipe.
Accessibility, safety, informed consent, and truthful feedback win.

For real-world examples, call `search_design_references` with a narrow query and `get_design_reference`
for a few entries. Record attribution and rights; borrow structure and measured tokens, never
screenshots, brand assets, copy, typefaces or visual identity. For an open-ended request, show 2-3
directions as distinct pages and ask which fits; when the user already chose or asked you to just
build, build.

### Existing UI: improve, fix, redesign

Call `get_design_improvement_plan` with the user task and target matrix in `context`, save its `query`
and `workflow.planHash`, and follow `webstylebook://workflows/improve-ui`: capture before; explore
before deciding (run the craft probe at a phone and a wide width, pass it to `audit_rendered_ux`, walk
the primary task through every area in `exploration.areas`, confirm each signal, and look up the laws
for what you found with `get_ux_principle_plan` and its `symptoms`); fix P0 and P1 findings first;
edit the real source, capture after under the same conditions, test behavior and accessibility, check
what the edit kept with `compare_page_revisions`, then call `validate_design_improvement_result` with
your findings and exploration coverage. Keep working behavior and product identity, and report
before/after, changes with reasons and what was not verified. Review-only requests stay read-only.
Commit, push, release and deployment need their own authorization.

### Craft

**Start from the one thing.** Build the first screen around the product's most important object, action
or feeling. If the opening would sit just as well on another product, look for what only this one can show.

**Compose, don't recolor.** Tokens over an unchanged layout are a reskin. The style is a starting tone:
compose what the brief needs.

**Write for this product.** If the headline still works after swapping one noun for a competitor's, say
something more specific. No invented metrics; back every claim with content the user can browse.

**Copy puts meaning before machinery.** Inspect the visible strings. The absence of internal jargon
is not a pass. For every material claim, conclusion, or recommendation, ask what supports it, and
match wording and certainty to that support; never invent evidence, facts or next steps. Rewrite a
sentence that would sit equally well on an unrelated product or page. Match prominence to
information value, task relevance and support.

**Component states belong to the component**: context selectors (`nav a:hover`) must not override a
primitive's own states.

The catalog is the source of truth; read the live resources instead of copying them here. Output is
deterministic and offline; the server never sees your repository.

<!-- Copy this block into your project's CLAUDE.md. Claude Code names a tool mcp__<server key>__<tool>,
     and a plugin's tool mcp__plugin_<plugin>_<server key>__<tool>. If you added the server under a key
     other than web-stylebook, the tool is mcp__<your key>__start_ui_design; the plugin's name stays
     mcp__plugin_web-stylebook_web-stylebook__start_ui_design. For Codex, use skills/AGENTS.md. -->
