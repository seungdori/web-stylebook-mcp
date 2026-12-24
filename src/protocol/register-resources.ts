import { McpServer, ResourceTemplate } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { CatalogRepository } from '../catalog/repository.js';
import type { VisualResolutionOptions } from '../visual-canonical/types.js';
import { REFERENCE_CATEGORIES, type Lang } from '../types.js';
import { ENTRY_TOOL, IMPROVEMENT_GUIDANCE, NEW_UI_GUIDANCE, NEW_UI_WORKFLOW_URI, SERVER_NAME, SERVER_VERSION, TOOL_NAMES } from '../server-info.js';
import { ERROR_CODES } from './errors.js';
import { catalogRecordView, bannedPatternCatalog, structureManifest, hasStyleGuide, MOOD_NOTE, structureRulesetHash, styleGuide, styleGuideView, styleMoods } from '../structure/guidance.js';
import { LAYOUT_FOR_KIND, LAYOUT_RULE } from '../structure/layout.js';
import { MUST_HAVE_RESOURCE_URI, mustHaveCatalog } from '../structure/must-haves.js';
import { composeDesignTokens } from '../tokens/compile.js';
import { DESIGN_MD_PLACEMENTS } from '../tokens/design-md.js';
import { styleValues, withMood } from '../tokens/moods.js';
import { VISUAL_SCHEMA } from '../catalog/visual.js';
import { FOUNDATIONS, FOUNDATION_IDENTITY, foundationManifest } from '../foundations/catalog.js';
import { FOUNDATION_SOURCES } from '../foundations/sources.js';
import { localizeFoundation, localizeProtocol, localizeSources } from '../foundations/planner.js';
import { IMPROVEMENT_WORKFLOW_SCHEMA, IMPROVEMENT_WORKFLOW_URI, improvementWorkflow } from '../improvement/workflow.js';
import { TYPE_PAIRINGS_URI, styleTypePairings, typePairingsResource } from '../typography/loading.js';
import { COPY_GUIDE_URI, COPY_PATTERNS_URI, copyGuide, copyPatterns } from '../copy/guide.js';
import { PHOTO_RULES_URI, photoRules } from '../start/photos.js';
import { CRAFT_GUIDE_URI, craftGuide } from '../craft/guide.js';
import { CRAFT_PROBE_PLAYWRIGHT_URI, CRAFT_PROBE_URI, CRAFT_PROBE_VERSION, craftProbePlaywrightSource, craftProbeSource } from '../craft/probe.js';

const JSON_MIME = 'application/json';
function json(uri: string, value: unknown) {
  return { contents: [{ uri, mimeType: JSON_MIME, text: JSON.stringify(value, null, 2) }] };
}
/**
 * Component ids the website split or renamed in the 2026-12 catalog. An old link resolves to the entries that replaced it.
 * A Map, so a URI id such as `constructor` or `__proto__` finds nothing instead of an Object.prototype member.
 */
export const RETIRED_COMPONENTS: ReadonlyMap<string, readonly string[]> = new Map([
  ['toast-snackbar', ['toast']],
  ['badge-chip', ['badge', 'chip']],
]);

function notFound(uri: string, kind: string, id: string) {
  return { contents: [{ uri, mimeType: JSON_MIME, text: JSON.stringify({ error: `${kind} '${id}' not found` }) }] };
}
/** The one optional locale=en|ko|ja query parameter, or the error resource to return. */
function localeQuery(u: URL): Lang | ReturnType<typeof json> {
  for (const key of new Set(u.searchParams.keys())) {
    if (key !== 'locale' || u.searchParams.getAll(key).length !== 1) {
      return json(u.href, { error: { code: 'INVALID_INPUT', message: 'only one locale query parameter is supported' } });
    }
  }
  const locale = u.searchParams.get('locale') ?? 'en';
  if (locale !== 'en' && locale !== 'ko' && locale !== 'ja') {
    return json(u.href, { error: { code: 'INVALID_INPUT', message: 'locale must be en, ko or ja' } });
  }
  return locale;
}

export function registerResources(server: McpServer, repo: CatalogRepository): void {
  const fixed = (name: string, uri: string, description: string, build: () => unknown) =>
    server.registerResource(name, uri, { title: name, description, mimeType: JSON_MIME }, async (u) => json(u.href, build()));

  fixed('manifest', 'webstylebook://manifest', 'Server + catalog manifest', () => ({
    server: { name: SERVER_NAME, version: SERVER_VERSION },
    catalogVersion: repo.catalogVersion,
    contentHash: repo.contentHash,
    schema: repo.envelope.schema,
    visualContract: repo.visualContractMetadata,
    structure: structureManifest(repo),
    designFoundations: foundationManifest(),
    improvementWorkflow: {
      schema: IMPROVEMENT_WORKFLOW_SCHEMA, resourceUri: IMPROVEMENT_WORKFLOW_URI,
      entryTool: 'get_design_improvement_plan', completionTool: 'validate_design_improvement_result',
      defaultIntent: 'implement-verify-report', executor: 'host-agent',
    },
    newUiWorkflow: {
      resourceUri: NEW_UI_WORKFLOW_URI, entryTool: ENTRY_TOOL, completionTool: 'validate_design_audit_result',
    },
    craft: {
      guideUriTemplate: `${CRAFT_GUIDE_URI}/{locale}`, probeUri: CRAFT_PROBE_URI, probePlaywrightUri: CRAFT_PROBE_PLAYWRIGHT_URI,
      probeVersion: CRAFT_PROBE_VERSION, tool: 'audit_rendered_craft', auditGroup: 'craft',
    },
    languages: repo.envelope.languages,
    counts: {
      styles: repo.allStyles().length,
      motion: repo.data.motionPatterns.length,
      components: repo.data.components.length,
      principles: repo.data.uxPrinciples.length,
      designPrinciples: repo.data.designPrinciples.length,
      auditChecks: repo.policies.auditChecks.length,
      surfaces: repo.data.stateSurfaces.length,
      stateRecipes: repo.data.stateRecipes.length,
      products: repo.data.productArchetypes.length,
      designReferences: repo.allReferences().length,
    },
    // must stay in the canonical CATALOG_DOMAINS order used by generated/manifest.v1.json
    domains: [
      'styles', 'motion', 'components', 'principles', 'design-principles',
      'states', 'products', 'references', 'policies',
    ],
    tools: TOOL_NAMES,
    errorCodes: ERROR_CODES,
    resourceUriTemplates: [
      'webstylebook://styles/{id}',
      'webstylebook://motion/{id}',
      'webstylebook://components/{id}',
      'webstylebook://design-principles/{id}',
      'webstylebook://foundations/{id}',
      'webstylebook://principles/{id}',
      'webstylebook://states/{surface}',
      'webstylebook://states/{surface}/{state}',
      'webstylebook://products/{id}',
      'webstylebook://references/{id}',
      'webstylebook://design-md/{id}',
      'webstylebook://typography/pairings/{id}',
      'webstylebook://copy/guide/{locale}',
      'webstylebook://copy/patterns/{locale}',
      'webstylebook://photos/rules/{locale}',
      'webstylebook://craft/guide/{locale}',
    ],
  }));

  fixed('styles', 'webstylebook://styles', 'Compact list of visual directions, each in one line', () => repo.listStyles().map((style) => (hasStyleGuide(style.id) ? { ...style, summary: styleGuide(style.id).look.essence } : style)));
  fixed('improve-ui-workflow', IMPROVEMENT_WORKFLOW_URI, 'Default existing-UI workflow: host implementation, matched comparison and evidence-backed report; localized in en/ko/ja', () => ({
    schema: IMPROVEMENT_WORKFLOW_SCHEMA,
    entryTool: 'get_design_improvement_plan', completionTool: 'validate_design_improvement_result',
    localized: Object.fromEntries((['en', 'ko', 'ja'] as const).map((locale) => [locale, improvementWorkflow(locale, undefined, FOUNDATION_IDENTITY.contentHash)])),
    guidance: IMPROVEMENT_GUIDANCE,
    notice: 'This resource explains the workflow. Obtain an execution plan with context from the entry tool before validating completion.',
  }));
  fixed('new-ui-workflow', NEW_UI_WORKFLOW_URI, 'Workflow for a new page or screen: direction, look, scene, build, tokens, then a look at the page and one copy check', () => ({
    schema: 'webstylebook.new-ui-workflow.v1',
    entryTool: ENTRY_TOOL,
    steps: [
      'start_ui_design with the product context and pageRole: direction, look, moods, fonts, photo plan, copy brief and next calls; recommend_design_direction and compare_design_directions look at more directions',
      'choose or make a mood and write the scene that fills the screen when the page opens, made of this product\'s own things; design the layout from the product, not from the style',
      'build it, with the get_ui_state_plan states of each surface that shows data or forms; search_design_references and get_design_reference for a few attributed examples, if you need them',
      'compose_design_tokens once the scene stands, with the colors it uses in overrides.colors; webstylebook://styles/{id} has the measured values',
      'look at the page at a phone and a desktop width and fix what looks wrong or does not work',
      'audit_copy once on the rendered HTML, for template lines and unsourced claims (webstylebook://copy/patterns/{locale})',
    ],
    whenAskedForAReview: ['get_design_audit_plan', 'audit_page_structure', 'audit_rendered_craft', 'get_design_principle_plan', 'get_ux_principle_plan', 'validate_design_audit_result'],
    guidance: NEW_UI_GUIDANCE.join(' '),
  }));
  fixed('motion', 'webstylebook://motion', 'Compact list of motion patterns', () => repo.listMotion());
  fixed('components', 'webstylebook://components', 'Component vocabulary', () => repo.listComponents());
  fixed('design-foundations', 'webstylebook://foundations', 'Compact index of actionable design foundations; retrieve selected localized guidance with get_design_improvement_plan', () => ({
    ...foundationManifest(),
    entries: FOUNDATIONS.map((entry) => ({
      id: entry.id, category: entry.category, name: entry.name, concerns: entry.concerns,
      surfaces: entry.surfaces, relatedPrincipleIds: entry.relatedPrincipleIds,
      resourceUri: `webstylebook://foundations/${entry.id}`,
    })),
  }));
  fixed('design-foundation-sources', 'webstylebook://foundations/sources', 'Research provenance: reviewed sources, bounded supported claims and standard levels; external publications retain their rights', () => ({
    ...FOUNDATION_IDENTITY,
    sources: FOUNDATION_SOURCES,
    notice: 'Source summaries and application guidance are independently authored. No upstream articles, screenshots or assets are bundled. Review dates are point-in-time; the runtime does not fetch these URLs.',
  }));
  server.registerResource('design-foundation-detail', new ResourceTemplate('webstylebook://foundations/{foundationId}', {
    list: async () => ({ resources: FOUNDATIONS.map((entry) => ({ uri: `webstylebook://foundations/${entry.id}`, name: entry.id, mimeType: JSON_MIME })) }),
  }), {
    title: 'Design foundation with conditional improvements',
    description: 'One localized foundation, its cited sources and comparison protocol. Optional query: locale=en|ko|ja. Examples are illustrative, not observed outcomes.',
    mimeType: JSON_MIME,
  }, async (u, v) => {
    const id = String(v.foundationId).split('?')[0] ?? '';
    const entry = FOUNDATIONS.find((foundation) => foundation.id === id);
    if (!entry) return notFound(u.href, 'design foundation', id);
    const locale = localeQuery(u);
    if (typeof locale !== 'string') return locale;
    return json(u.href, {
      identity: FOUNDATION_IDENTITY, foundation: localizeFoundation(entry, locale),
      sources: localizeSources(entry.sourceIds, locale), protocol: localizeProtocol(locale),
    });
  });
  fixed(
    'design-principles',
    'webstylebook://design-principles',
    'Practical visual-design principles with placement and verification guidance',
    () => ({
      categories: repo.data.designPrincipleCategories,
      principles: repo.listDesignPrinciples(),
    }),
  );
  fixed('principles', 'webstylebook://principles', 'Curated UX principles with attribution and evidence labels', () => ({
    attribution: repo.uxPrincipleAttribution,
    categories: repo.data.uxPrincipleCategories,
    principles: repo.listPrinciples(),
  }));
  fixed('state-surfaces', 'webstylebook://states/surfaces', 'UI state surfaces', () => repo.listSurfaces());
  fixed('products', 'webstylebook://products', 'Product archetypes', () => repo.listProducts());
  fixed('references', 'webstylebook://references', 'Compact real-world design reference library with source and rights metadata', () => ({
    schema: repo.referenceLibrary.schema,
    generatedAt: repo.referenceLibrary.generatedAt,
    sourceRevision: repo.referenceLibrary.sourceRevision,
    sourceFiles: repo.referenceLibrary.sourceFiles,
    count: repo.allReferences().length,
    categories: REFERENCE_CATEGORIES,
    tags: repo.listReferenceTags(),
    attribution: repo.referenceLibrary.attribution,
    references: repo.listReferences(),
  }));
  fixed('anti-patterns', 'webstylebook://policies/anti-patterns', 'Common anti-patterns', () => repo.policies.antiPatterns);
  fixed('verification', 'webstylebook://policies/verification', 'Verification checklist', () => repo.policies.verification);
  fixed('audit-checks', 'webstylebook://policies/audit-checks', 'Stable audit ids, applicability, severity and evidence metadata', () => repo.policies.auditChecks);
  fixed(
    'structure-banned-patterns',
    'webstylebook://structure/banned-patterns',
    'Generic page patterns audit_page_structure looks for, whatever the style, with machine-checkable criteria, thresholds, and the ruleset hash',
    () => bannedPatternCatalog(),
  );
  fixed(
    'structure-must-haves',
    MUST_HAVE_RESOURCE_URI,
    'Elements each product type requires and the zone each must sit in, with the criteria audit_page_structure uses to find them',
    () => ({ ...mustHaveCatalog(), rulesetHash: structureRulesetHash() }),
  );
  fixed(
    'type-pairings',
    TYPE_PAIRINGS_URI,
    "Index of alternative font pairings for every style, with page roles and licences; the style's authored fonts stay the default. Read /typography/pairings/{styleId} for one style's Korean and Japanese faces and loading code",
    () => typePairingsResource(repo),
  );

  server.registerResource('style', new ResourceTemplate('webstylebook://styles/{styleId}', {
    list: async () => ({ resources: repo.allStyles().map((s) => ({ uri: `webstylebook://styles/${s.id}`, name: s.id, mimeType: JSON_MIME })) }),
  }), {
    title: 'Style detail',
    description: 'Full detail for one style, including its look (color, type, surface, shape, space, motion, imagery, ways to express it, how to make it), what works against it with detection criteria, how to decide the layout from the product, its resolved native visual contract and source identity. Optional query parameters: locale=en|ko|ja, mode=light|dark, revision=<expected revision>.',
    mimeType: JSON_MIME,
  }, async (u, v) => {
    // The SDK's simple URI-template variable also captures a query suffix.
    const styleId = String(v.styleId).split('?')[0] ?? '';
    const s = repo.getStyle(styleId);
    if (!s) return notFound(u.href, 'style', styleId);
    try {
      const options: VisualResolutionOptions & { revision?: string } = {};
      for (const key of new Set(u.searchParams.keys())) {
        if (!['locale', 'mode', 'revision'].includes(key)) {
          throw new Error(`unsupported visual contract query parameter '${key}'`);
        }
        if (u.searchParams.getAll(key).length !== 1) {
          throw new Error(`visual contract query parameter '${key}' must appear once`);
        }
      }
      const locale = u.searchParams.get('locale');
      const mode = u.searchParams.get('mode');
      const revision = u.searchParams.get('revision');
      if (locale !== null) {
        if (locale !== 'en' && locale !== 'ko' && locale !== 'ja') {
          throw new Error(`unsupported visual contract locale '${locale}'`);
        }
        options.contentLocale = locale;
      }
      if (mode !== null) {
        if (mode !== 'light' && mode !== 'dark') {
          throw new Error(`unsupported visual contract mode '${mode}'`);
        }
        options.mode = mode;
      }
      if (revision !== null) options.revision = revision;
      return json(u.href, {
        ...catalogRecordView(s),
        ...styleGuideView(s.id),
        moodNote: MOOD_NOTE,
        moods: styleMoods(s.id),
        layout: { rule: LAYOUT_RULE, byPageKind: LAYOUT_FOR_KIND },
        visualContract: styleValues(repo.getVisualContract(s.id, options)),
      });
    } catch (error) {
      return json(u.href, {
        error: { code: 'INVALID_INPUT', message: error instanceof Error ? error.message : String(error) },
      });
    }
  });

  server.registerResource('style-type-pairings', new ResourceTemplate(`${TYPE_PAIRINGS_URI}/{styleId}`, {
    list: async () => ({ resources: repo.allStyles().map((s) => ({ uri: `${TYPE_PAIRINGS_URI}/${s.id}`, name: `${s.id} type pairings`, mimeType: JSON_MIME })) }),
  }), {
    title: 'Type pairings for one style',
    description: "One style's authored display and body fonts and its alternative pairings, with paste-ready <link> tags and CSS font stacks for a page in the requested language, and licences. Optional query: locale=en|ko|ja.",
    mimeType: JSON_MIME,
  }, async (u, v) => {
    const styleId = String(v.styleId).split('?')[0] ?? '';
    if (!repo.getStyle(styleId)) return notFound(u.href, 'style', styleId);
    const locale = localeQuery(u);
    return typeof locale === 'string' ? json(u.href, styleTypePairings(repo, styleId, locale)) : locale;
  });

  const byLocale = (name: string, base: string, title: string, description: string, build: (locale: Lang) => unknown) =>
    server.registerResource(name, new ResourceTemplate(`${base}/{locale}`, {
      list: async () => ({ resources: (['en', 'ko', 'ja'] as const).map((locale) => ({ uri: `${base}/${locale}`, name: `${name} (${locale})`, mimeType: JSON_MIME })) }),
    }), { title, description, mimeType: JSON_MIME }, async (u, v) => {
      const locale = String(v.locale).split('?')[0] ?? '';
      if (locale !== 'en' && locale !== 'ko' && locale !== 'ja') return json(u.href, { error: { code: 'INVALID_INPUT', message: 'locale must be en, ko or ja' } });
      if (u.search) return json(u.href, { error: { code: 'INVALID_INPUT', message: `${name} takes no query parameters` } });
      return json(u.href, build(locale));
    });
  byLocale('copy-guide', COPY_GUIDE_URI, 'Copy rules and product voices',
    'Rules for buttons, empty states, errors, loading, confirmations, numbers and register, and a voice for each product type with a sample hero, empty state and error, in one language (en, ko or ja).',
    copyGuide);
  byLocale('copy-patterns', COPY_PATTERNS_URI, 'Copy patterns to check',
    'Copy patterns to check page text against in one language (en, ko or ja): template lines seen on generated pages and unsourced claims, each with its regular expression, verdict, related catalog anti-patterns and a rewrite.',
    copyPatterns);
  byLocale('photo-rules', PHOTO_RULES_URI, 'Stock photo rules',
    'The stock photo rules start_ui_design photo plans refer to, in one language (en, ko or ja): the licence pages and the date they were read, where to pick photos, how to credit them, what a photo must not imply, the image markup, and what to do without a fitting photo.',
    photoRules);

  byLocale('craft-guide', CRAFT_GUIDE_URI, 'Craft techniques and their checks',
    'The craft techniques (type pairing, tracking and leading by size, size steps, line breaks, color restraint and spacing rhythm, asset consistency, reference calibration) with the rendered-page checks of audit_rendered_craft, their bands and how to run the probe, in one language (en, ko or ja).',
    craftGuide);
  const javascript = (name: string, uri: string, description: string, build: () => string) =>
    server.registerResource(name, uri, { title: name, description, mimeType: 'text/javascript' }, async (u) => ({ contents: [{ uri: u.href, mimeType: 'text/javascript', text: build() }] }));
  javascript('craft-probe', CRAFT_PROBE_URI,
    'The craft probe: one JavaScript expression that measures the rendered page in a browser and evaluates to the JSON audit_rendered_craft takes. Run it with page.evaluate, a DevTools console or a browser JavaScript tool after fonts load.',
    craftProbeSource);
  javascript('craft-probe-playwright', CRAFT_PROBE_PLAYWRIGHT_URI,
    'The craft probe wrapped as a Playwright function `async (page) => ...`, for tools that run Playwright code from a file.',
    craftProbePlaywrightSource);

  server.registerResource('design-md', new ResourceTemplate('webstylebook://design-md/{styleId}', {
    list: async () => ({ resources: repo.allStyles().map((s) => ({ uri: `webstylebook://design-md/${s.id}`, name: `${s.id} DESIGN.md`, mimeType: 'text/markdown' })) }),
  }), {
    title: 'Style as DESIGN.md',
    description: 'One style as a DESIGN.md file (google-labs-code/design.md, version alpha) built from its pinned visual contract: the same text compose_design_tokens returns for format "design-md" with contract.schema set. The file is in the style\'s first mood, or the first light or dark one with mode; that tool takes the others. Optional query parameters: locale=en|ko|ja, mode=light|dark, placement=front-matter|interleaved.',
    mimeType: 'text/markdown',
  }, async (u, v) => {
    const styleId = String(v.styleId).split('?')[0] ?? '';
    if (!repo.getStyle(styleId)) return notFound(u.href, 'style', styleId);
    try {
      for (const key of new Set(u.searchParams.keys())) {
        if (!['locale', 'mode', 'placement'].includes(key)) throw new Error(`unsupported DESIGN.md query parameter '${key}'`);
        if (u.searchParams.getAll(key).length !== 1) throw new Error(`DESIGN.md query parameter '${key}' must appear once`);
      }
      const locale = u.searchParams.get('locale') ?? 'en';
      const mode = u.searchParams.get('mode');
      const placement = u.searchParams.get('placement') ?? 'front-matter';
      if (locale !== 'en' && locale !== 'ko' && locale !== 'ja') throw new Error(`unsupported DESIGN.md locale '${locale}'`);
      if (mode !== null && mode !== 'light' && mode !== 'dark') throw new Error(`unsupported DESIGN.md mode '${mode}'`);
      if (!(DESIGN_MD_PLACEMENTS as readonly string[]).includes(placement)) throw new Error(`unsupported DESIGN.md placement '${placement}'`);
      const result = composeDesignTokens(withMood({
        primaryStyleId: styleId, format: 'design-md' as const, locale: locale as Lang, contract: { schema: VISUAL_SCHEMA },
        ...(mode !== null ? { colorMode: mode } : {}),
        designMd: { tokenPlacement: placement as (typeof DESIGN_MD_PLACEMENTS)[number] },
      }, repo), repo);
      return { contents: [{ uri: u.href, mimeType: 'text/markdown', text: result.content }] };
    } catch (error) {
      return json(u.href, {
        error: { code: 'INVALID_INPUT', message: error instanceof Error ? error.message : String(error) },
      });
    }
  });

  server.registerResource('motion-detail', new ResourceTemplate('webstylebook://motion/{motionId}', {
    list: async () => ({ resources: repo.data.motionPatterns.map((m) => ({ uri: `webstylebook://motion/${m.id}`, name: m.id, mimeType: JSON_MIME })) }),
  }), { title: 'Motion detail', description: 'Full detail for one motion pattern', mimeType: JSON_MIME }, async (u, v) => {
    const m = repo.getMotion(String(v.motionId)); return m ? json(u.href, m) : notFound(u.href, 'motion', String(v.motionId));
  });

  server.registerResource('component-detail', new ResourceTemplate('webstylebook://components/{componentId}', {
    list: async () => ({ resources: repo.data.components.map((c) => ({ uri: `webstylebook://components/${c.id}`, name: c.id, mimeType: JSON_MIME })) }),
  }), { title: 'Component detail', description: 'Full detail for one component term', mimeType: JSON_MIME }, async (u, v) => {
    const id = String(v.componentId);
    const c = repo.getComponent(id);
    if (c) return json(u.href, c);
    const replacedBy = RETIRED_COMPONENTS.get(id);
    if (!replacedBy) return notFound(u.href, 'component', id);
    return json(u.href, {
      id,
      retired: true,
      note: `'${id}' is no longer a catalog component; use ${replacedBy.map((r) => `'${r}'`).join(' and ')} instead.`,
      replacedBy: replacedBy.map((r) => ({ uri: `webstylebook://components/${r}`, component: repo.getComponent(r) })),
    });
  });

  server.registerResource(
    'design-principle-detail',
    new ResourceTemplate('webstylebook://design-principles/{designPrincipleId}', {
      list: async () => ({
        resources: repo.data.designPrinciples.map((principle) => ({
          uri: `webstylebook://design-principles/${principle.id}`,
          name: principle.id,
          mimeType: JSON_MIME,
        })),
      }),
    }),
    {
      title: 'Design principle detail',
      description: 'Placement, application, verification, caution, and relationships for one design principle',
      mimeType: JSON_MIME,
    },
    async (u, v) => {
      const principle = repo.getDesignPrinciple(String(v.designPrincipleId));
      return principle
        ? json(u.href, principle)
        : notFound(u.href, 'design principle', String(v.designPrincipleId));
    },
  );

  server.registerResource('principle-detail', new ResourceTemplate('webstylebook://principles/{principleId}', {
    list: async () => ({
      resources: repo.data.uxPrinciples.map((principle) => ({
        uri: `webstylebook://principles/${principle.id}`,
        name: principle.id,
        mimeType: JSON_MIME,
      })),
    }),
  }), { title: 'UX principle detail', description: 'Application, verification, caution, and evidence for one UX principle', mimeType: JSON_MIME }, async (u, v) => {
    const principle = repo.getPrinciple(String(v.principleId));
    return principle
      ? json(u.href, { ...principle, attribution: repo.uxPrincipleAttribution })
      : notFound(u.href, 'UX principle', String(v.principleId));
  });

  server.registerResource('product-detail', new ResourceTemplate('webstylebook://products/{productId}', {
    list: async () => ({ resources: repo.data.productArchetypes.map((p) => ({ uri: `webstylebook://products/${p.id}`, name: p.id, mimeType: JSON_MIME })) }),
  }), { title: 'Product archetype detail', description: 'Full detail for one product archetype', mimeType: JSON_MIME }, async (u, v) => {
    const p = repo.getProduct(String(v.productId)); return p ? json(u.href, p) : notFound(u.href, 'product', String(v.productId));
  });

  server.registerResource('reference-detail', new ResourceTemplate('webstylebook://references/{referenceId}', {
    list: async () => ({
      resources: repo.allReferences().map((reference) => ({
        uri: `webstylebook://references/${reference.id}`,
        name: reference.title,
        mimeType: JSON_MIME,
      })),
    }),
  }), {
    title: 'Design reference detail',
    description: 'Full observed design reference with tokens, attribution, adaptation notice, and rights notice',
    mimeType: JSON_MIME,
  }, async (u, v) => {
    const reference = repo.getReference(String(v.referenceId));
    return reference
      ? json(u.href, {
        ...reference,
        library: {
          schema: repo.referenceLibrary.schema,
          generatedAt: repo.referenceLibrary.generatedAt,
          sourceRevision: repo.referenceLibrary.sourceRevision,
        },
        attribution: repo.referenceLibrary.attribution,
      })
      : notFound(u.href, 'design reference', String(v.referenceId));
  });

  server.registerResource('surface-detail', new ResourceTemplate('webstylebook://states/{surfaceId}', {
    list: async () => ({ resources: repo.data.stateSurfaces.map((s) => ({ uri: `webstylebook://states/${s.id}`, name: s.id, mimeType: JSON_MIME })) }),
  }), { title: 'State surface', description: 'Surface + its state ids', mimeType: JSON_MIME }, async (u, v) => {
    const sid = String(v.surfaceId);
    const surface = repo.getSurface(sid);
    if (!surface) return notFound(u.href, 'surface', sid);
    return json(u.href, { ...surface, states: repo.recipesForSurface(sid).map((r) => ({ id: r.id, criticality: r.criticality, category: r.category })) });
  });

  server.registerResource('state-recipe', new ResourceTemplate('webstylebook://states/{surfaceId}/{stateId}', {
    list: async () => ({
      resources: repo.data.stateRecipes.map((r) => ({ uri: `webstylebook://states/${r.surfaceIds[0] ?? ''}/${r.id}`, name: r.id, mimeType: JSON_MIME })),
    }),
  }), { title: 'State recipe', description: 'Full contract for one UI state', mimeType: JSON_MIME }, async (u, v) => {
    // validate the {surfaceId} path segment too — a recipe only exists "under" its own surfaces
    const r = repo.getRecipe(String(v.stateId));
    if (!r || !r.surfaceIds.includes(String(v.surfaceId))) return notFound(u.href, 'state', `${String(v.surfaceId)}/${String(v.stateId)}`);
    return json(u.href, r);
  });
}
