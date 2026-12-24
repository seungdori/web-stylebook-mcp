// Plan PR 5 (2026-11-25 design-quality plan, 3.3, 5.3 and 8): in the 0.16.0 runs 7 of the 26 sessions that called the
// server stopped after recommend_design_direction and 15 never received a font. start_ui_design returns the direction,
// structure, fonts, photo plan, copy brief and next calls in one result of at most 16 KiB.
import { groundMode, styleMoods, styleVariables } from '../src/structure/guidance.js';
import { beforeAll, describe, expect, it } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { CatalogRepository } from '../src/catalog/repository.js';
import { createWebStylebookServer } from '../src/server.js';
import { ENTRY_TOOL, SERVER_INSTRUCTIONS } from '../src/server-info.js';
import { PAGE_KIND_OF, PAGE_ROLES } from '../src/recommendation/page-roles.js';
import { COPY_PATTERNS } from '../src/copy/lexicon.js';
import { START_UI_DESIGN_BUDGET_BYTES, renderStartUiDesign, startUiDesign } from '../src/start/start-ui-design.js';
import { PHOTO_PLANS } from '../src/start/photos.js';
import { LAYOUT_FOR_KIND, LAYOUT_RULE } from '../src/structure/layout.js';

const repo = CatalogRepository.load();
const LOCALES = ['en', 'ko', 'ja'] as const;
const STYLE_IDS = repo.allStyles().map((style) => style.id);
const LANDING = { productDescription: 'A marketing landing page for an AI meeting notes SaaS', productType: 'operational-saas' as const };

let client: Client;
beforeAll(async () => {
  const server = createWebStylebookServer(repo);
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  client = new Client({ name: 'start-ui-design-test', version: '0.0.0' });
  await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
});
const call = (args: Record<string, unknown>) => client.callTool({ name: 'start_ui_design', arguments: args });
const body = async (args: Record<string, unknown>) => (await call(args)).structuredContent as ReturnType<typeof startUiDesign>;

describe('start_ui_design is the entry tool', () => {
  it('is what the instructions and the new-ui workflow send a new page to', async () => {
    expect(ENTRY_TOOL).toBe('start_ui_design');
    expect(SERVER_INSTRUCTIONS.split(/(?<=\.)\s/)[0]).toContain('start_ui_design');
    const workflow = JSON.parse((await client.readResource({ uri: 'webstylebook://workflows/new-ui' })).contents[0]!.text as string);
    expect(workflow.entryTool).toBe('start_ui_design');
    expect(workflow.steps[0]).toMatch(/^start_ui_design/);
  });

  it('sends recommend_design_direction callers to it first', async () => {
    const { tools } = await client.listTools();
    const description = (name: string) => tools.find((tool) => tool.name === name)!.description!;
    expect(description('recommend_design_direction')).toMatch(/^Call after start_ui_design when you need more than its three directions/);
    expect(description('start_ui_design')).toMatch(/^Call first, before writing HTML, CSS or JSX for any new page or screen/);
  });
});

describe('start_ui_design results', () => {
  it(`stay within ${START_UI_DESIGN_BUDGET_BYTES} bytes and are deterministic for every page role and locale`, async () => {
    for (const pageRole of PAGE_ROLES) {
      for (const locale of LOCALES) {
        const args = { ...LANDING, pageRole, locale };
        const first = await call(args);
        await call({ ...LANDING, pageRole: 'dashboard', locale: 'en' });
        const second = await call(args);
        expect(JSON.stringify(second), `${pageRole} ${locale}`).toBe(JSON.stringify(first));
        expect(Buffer.byteLength(JSON.stringify(first)), `${pageRole} ${locale}`).toBeLessThanOrEqual(START_UI_DESIGN_BUDGET_BYTES);
        expect(first.isError, `${pageRole} ${locale}`).toBeFalsy();
      }
    }
  });

  it('stay within the budget for every style, not only the one that ranks first', () => {
    for (const { id: styleId } of repo.allStyles()) {
      for (const pageRole of [undefined, ...PAGE_ROLES]) {
        for (const locale of LOCALES) {
          // A shop's product page carries the most: photos, conditional must-haves and the longest copy rules.
          for (const productType of new Set([LANDING.productType, 'commerce', 'content-editorial'] as const)) {
            const result = startUiDesign({ ...LANDING, productType, ...(pageRole ? { pageRole } : {}), locale, styleId }, repo);
            const bytes = Buffer.byteLength(JSON.stringify({ content: [{ type: 'text', text: renderStartUiDesign(result) }], structuredContent: result }));
            expect(bytes, `${styleId} ${pageRole} ${locale} ${productType}`).toBeLessThanOrEqual(START_UI_DESIGN_BUDGET_BYTES);
          }
        }
      }
    }
  }, 30_000); // about 7,000 results

  it('give the look and moods of the style and leave the layout to the scene, with a line for this kind of page', () => {
    for (const pageRole of [undefined, ...PAGE_ROLES]) {
      const result = startUiDesign({ productDescription: 'x', styleId: 'quiet-utility', ...(pageRole ? { pageRole } : {}) }, repo);
      const rule = pageRole ? LAYOUT_FOR_KIND[PAGE_KIND_OF[pageRole]] : LAYOUT_RULE;
      expect(result.layout, pageRole).toEqual({ rule });
      expect(renderStartUiDesign(result), pageRole).toContain(rule);
      for (const key of ['hero', 'sectionOrder', 'signatureMoves', 'core', 'avoid']) expect(result.style).not.toHaveProperty(key);
    }
  });

  it('name the condition under which a must-have can be skipped', () => {
    const result = startUiDesign({ productDescription: 'x', productType: 'commerce', pageRole: 'product-detail' }, repo);
    expect(result.mustHaves!.items.filter((item) => 'skipIf' in item)).toEqual([expect.objectContaining({ skipIf: 'single-variant' })]);
    expect(renderStartUiDesign(result)).toContain('(skip if single-variant)');
  });

  it('give an article the voice of an article, whatever the product sells', () => {
    const voice = (productType: 'commerce' | undefined, pageRole: 'blog-article' | 'product-detail') =>
      startUiDesign({ productDescription: 'x', ...(productType ? { productType } : {}), pageRole }, repo).copy.voice?.productType;
    expect(voice('commerce', 'blog-article')).toBe('content-editorial');
    expect(voice('commerce', 'product-detail')).toBe('commerce');
  });

  it('do not read the verb "store" as a shop', () => {
    const type = (productDescription: string) => startUiDesign({ productDescription }, repo).page.productType.value;
    expect(type('How to store bread for a week')).toBe('other');
    expect(type('An app that stores your receipts')).not.toBe('commerce');
    expect(type('A store for handmade lamps')).toBe('commerce');
  });

  it('give a landing page its direction, look, fonts, photo plan, copy brief and next calls', async () => {
    const result = await body({ ...LANDING, locale: 'ko' });
    expect(result.page.pageRole).toEqual({ value: 'marketing-landing', source: 'inferred' });
    expect(result.directions).toHaveLength(3);
    expect(result.style).toMatchObject({ styleId: result.directions[0]!.styleId, chosen: 'top-ranked' });
    expect(result.style.moods.length).toBeGreaterThanOrEqual(5);
    expect(result.mustHaves?.productType).toBe('campaign');
    expect(result.fonts.authored.head).toContain('<link rel="stylesheet" href="https://');
    expect(result.fonts.authored.css).toContain('--font-display:');
    // The budget drops the second pairing first; the pairings resource has them all.
    expect(result.fonts.alternatives.length).toBeGreaterThan(0);
    for (const alt of result.fonts.alternatives) expect(alt.css).toMatch(/--font-body: '[^']+', '[^']+'/);
    expect(result.photos.use).toBe(true);
    expect(result.copy.voice).toMatchObject({ productType: 'operational-saas', register: '합니다체' });
    expect(result.copy.watch.map((entry) => entry.id)).toEqual(['ko-social-proof-count', 'ko-setup-minutes', 'ko-stop-doing-closer', 'ko-generic-cta', 'ko-team-size-pricing']);
    // One copy check closes a new page; the measured audits wait until someone asks for a review.
    expect(result.next.map((step) => step.tool)).toEqual(['compose_design_tokens', 'get_ui_state_plan', 'audit_copy']);
    expect(result.mustHaves!.productType).toBe('campaign');
  });

  it('give five copy patterns of the requested language for every page role', async () => {
    for (const pageRole of PAGE_ROLES) {
      for (const locale of LOCALES) {
        const watch = startUiDesign({ ...LANDING, pageRole, locale }, repo).copy.watch;
        expect(watch, `${pageRole} ${locale}`).toHaveLength(5);
        for (const entry of watch) expect(COPY_PATTERNS.find((pattern) => pattern.id === entry.id)!.locales, entry.id).toContain(locale);
      }
    }
  });

  it('plan photos only where they carry information', () => {
    const uses = Object.fromEntries(PAGE_ROLES.map((role) => [role, PHOTO_PLANS[role].use]));
    expect(uses).toMatchObject({ dashboard: false, 'data-table': false, settings: false, docs: false, signup: false, 'restaurant-local': true, portfolio: true, 'product-detail': true });
    expect(startUiDesign({ productDescription: 'A product page', productType: 'developer-tool', pageRole: 'product-detail' }, repo).photos.use).toBe(false);
    const shop = startUiDesign({ productDescription: 'A product page for a hand blender', productType: 'commerce', pageRole: 'product-detail', locale: 'ja' }, repo).photos;
    expect(shop.use).toBe(true);
    if (!shop.use) throw new Error('expected photo slots');
    expect(shop.slots.map((slot) => slot.slot)).toEqual(['hero', 'detail', 'scale']);
    expect(shop.credit).toContain('Photo by {name} on {Source}');
    expect(shop.rulesUri).toBe('webstylebook://photos/rules/ja');
    const portfolio = startUiDesign({ productDescription: 'My design portfolio', productType: 'portfolio', pageRole: 'portfolio' }, repo).photos;
    if (!portfolio.use) throw new Error('expected photo slots');
    expect(portfolio.slots.every((slot) => slot.own && !slot.query)).toBe(true);
  });

  it('write the photo rules in the requested language, inline and in the rules resource', async () => {
    const script = { en: /^[\x20-\x7e]+$/, ko: /[가-힣]/, ja: /[ぁ-んァ-ン]/ } as const;
    for (const locale of LOCALES) {
      const result = startUiDesign({ productDescription: 'A product page for a hand blender', productType: 'commerce', pageRole: 'product-detail', locale }, repo);
      if (!result.photos.use) throw new Error('expected photo slots');
      const read = await client.readResource({ uri: result.photos.rulesUri });
      const rules = JSON.parse((read.contents[0] as { text: string }).text);
      expect(rules).toMatchObject({ termsChecked: '2026-11-25', credit: result.photos.credit, fallback: result.photos.fallback });
      for (const field of ['pick', 'credit', 'dont', 'markup', 'fallback'] as const) expect(rules[field], `${locale} ${field}`).toMatch(script[locale]);
      expect(result.photos.credit).toContain('Photo by {name} on {Source}');
      expect(renderStartUiDesign(result)).toContain(`\nRules: ${result.photos.rulesUri}`);
      const landing = startUiDesign({ ...LANDING, locale }, repo);
      if (!landing.photos.use) throw new Error('expected photo slots');
      expect(renderStartUiDesign(landing)).toContain(`${landing.photos.credit} Rules: ${landing.photos.rulesUri}`);
    }
  });

  it('keep the product must-haves off pages that are not the product main page', () => {
    expect(startUiDesign({ ...LANDING, pageRole: 'settings' }, repo).mustHaves).toBeUndefined();
    expect(startUiDesign({ ...LANDING, pageRole: 'dashboard' }, repo).mustHaves?.productType).toBe('operational-saas');
  });

  it('build with a requested style and reject an unknown one', async () => {
    const result = await body({ ...LANDING, styleId: 'swiss-poster' });
    expect(result.style).toMatchObject({ styleId: 'swiss-poster', chosen: 'requested' });
    expect(result.next[0]).toMatchObject({ tool: 'compose_design_tokens', arguments: { primaryStyleId: 'swiss-poster' } });
    const bad = await call({ ...LANDING, styleId: 'swiss-postr' });
    expect(bad.isError).toBe(true);
    expect((bad.structuredContent as { error: { code: string } }).error.code).toBe('STYLE_NOT_FOUND');
    expect((bad.structuredContent as { suggestions?: string[] }).suggestions).toContain('swiss-poster');
  });

  it('returns next calls the server accepts as they stand', async () => {
    // compose_design_tokens was listed without its required format, so the first call an agent copied failed.
    const placeholder = (args: Record<string, unknown>) => JSON.parse(JSON.stringify(args)
      .replace('<a webstylebook://states/surfaces id>', 'form').replace('<rendered HTML>', '<main><h1>Plan</h1><p>Text.</p></main>').replace('<page CSS>', 'body{margin:0}'));
    for (const brief of [{ ...LANDING }, { productDescription: '다크 모드가 필수인 분석 대시보드', locale: 'ko' }, { productDescription: 'Type archive', styleId: 'mono-type', constraints: ['light and dark mode'], locale: 'ja' }, { ...LANDING, styleId: 'liquid-metal' }]) {
      const result = await body(brief);
      for (const step of result.next) {
        if ('resource' in step) {
          expect((await client.readResource({ uri: step.resource! })).contents.length, step.resource).toBeGreaterThan(0);
        } else if (step.arguments) {
          const answer = await client.callTool({ name: step.tool, arguments: placeholder(step.arguments) });
          expect(answer.isError, `${step.tool}: ${JSON.stringify(answer.content).slice(0, 300)}`).toBeFalsy();
        }
      }
    }
  });

  it('offers the moods of the style, with no list of things to avoid and no steps for the first screen', async () => {
    for (const styleId of STYLE_IDS) {
      const result = await body({ ...LANDING, styleId });
      const sorted = (moods: readonly { id: string; scenes: readonly string[] }[]) => moods.map((mood) => ({ ...mood, scenes: [...mood.scenes].sort() })).sort((a, b) => a.id.localeCompare(b.id));
      expect(sorted(result.style.moods), styleId).toEqual(sorted(styleMoods(styleId)));
      expect(result.layout, styleId).toEqual({ rule: LAYOUT_FOR_KIND.present });
      // The page is built from the scene before any other call, so what that takes is here and the colours come after.
      expect(result.style.look.techniques.length, styleId).toBeGreaterThanOrEqual(3);
      expect(result.style.look, styleId).not.toHaveProperty('expressions');
      expect(result.next[0], styleId).toMatchObject({ tool: 'compose_design_tokens', arguments: { mood: result.style.moods[0]!.id }, when: expect.stringMatching(/^once the scene stands/) });
      const text = renderStartUiDesign(startUiDesign({ ...LANDING, styleId }, repo));
      for (const { id } of styleMoods(styleId)) expect(text, styleId).toContain(id);
      expect(text, styleId).toContain(result.style.moods[0]!.scenes[0]);
    }
  });

  it('puts a mood and a scene first that differ from brief to brief, so two products in one style do not open alike', () => {
    const products = ['Luxury watch brand', '명품 시계 브랜드', 'Dental clinic', 'Jazz festival', 'Night train tickets', 'Ceramics studio', 'Tax filing app', 'Bakery', 'Law firm', 'Language school', 'Bike rental', 'Museum of glass',
      'Hospice', 'Coffee roaster', 'Moving company', 'Podcast network', 'Garden centre', 'Chess club', 'Ferry line', 'Shoe repair', 'Weather app', 'Wedding venue', 'Seed bank', 'Print shop'];
    for (const styleId of ['fusion-noir-metal', 'quiet-utility', 'paper-cut']) {
      const firsts = products.map((productDescription) => startUiDesign({ productDescription, styleId }, repo).style.moods[0]!);
      expect(new Set(firsts.map((mood) => mood.id)).size, styleId).toBeGreaterThanOrEqual(5);
      expect(new Set(firsts.map((mood) => mood.scenes[0])).size, styleId).toBeGreaterThanOrEqual(8);
    }
  });

  it('gives readable tokens for every mood, for a page\'s own colours, and the website\'s when asked', async () => {
    const compose = (args: Record<string, unknown>) => client.callTool({ name: 'compose_design_tokens', arguments: args });
    type Tokens = { warnings: string[]; notes: string[]; visualContract: { colors: Record<string, string> } };
    const tokens = async (args: Record<string, unknown>) => {
      const answer = await compose({ format: 'json', ...args });
      expect(answer.isError, JSON.stringify(answer.content).slice(0, 300)).toBeFalsy();
      return answer.structuredContent as unknown as Tokens;
    };
    for (const styleId of STYLE_IDS) {
      const moods = styleMoods(styleId);
      const authored = repo.getVisualContract(styleId).colors;
      // Brushed metal asks for a look at the rendered page in any colours; a mood must not add to that.
      const kinds = (warnings: string[]) => warnings.map((line) => line.replace(/^(?:light|dark): /, ''));
      const known = kinds((await tokens({ primaryStyleId: styleId, mood: 'original' })).warnings);
      const added = (warnings: string[]) => kinds(warnings).filter((line) => !known.includes(line));
      for (const mood of moods) {
        const { warnings, notes, visualContract } = await tokens({ primaryStyleId: styleId, mood: mood.id });
        expect(added(warnings), `${styleId} ${mood.id}`).toEqual([]);
        expect(visualContract.colors).toMatchObject({ canvas: mood.colors.ground, text: mood.colors.words, accent: mood.colors.mark ?? mood.colors.words });
        for (const [name, value] of Object.entries(mood.vars ?? {})) expect(notes.join(), `${styleId} ${mood.id}`).toContain(`${name}: ${value}`);
      }
      // Nothing is refused: no colours at all, or only the two a brand has, on the other kind of ground.
      expect((await tokens({ primaryStyleId: styleId })).visualContract.colors.canvas).toBe(moods[0]!.colors.ground);
      const brand = await tokens({ primaryStyleId: styleId, overrides: { colors: { canvas: '#fafafa', accent: '#1144cc' } }, contract: { schema: 'webstylebook.visual.v1' } });
      expect(brand.visualContract.colors).toMatchObject({ canvas: '#fafafa', accent: '#1144cc', link: '#1144cc' });
      expect(added(brand.warnings), styleId).toEqual([]);
      expect((await tokens({ primaryStyleId: styleId, mood: 'original' })).visualContract.colors, styleId).toEqual(authored);
      for (const format of ['css-variables', 'tailwind', 'typescript', 'design-md']) {
        const answer = JSON.stringify(await compose({ primaryStyleId: styleId, format, mood: moods[1]!.id }));
        for (const value of [moods[1]!.colors.ground, ...Object.values(moods[1]!.vars ?? {})]) expect(answer, `${styleId} ${format}`).toContain(value);
        for (const value of Object.values(styleVariables(styleId))) expect(answer, `${styleId} ${format}`).not.toContain(value);
      }
      expect((await compose({ primaryStyleId: styleId, format: 'json', mood: 'no-such-mood' })).content).toMatchObject([{ text: expect.stringContaining(moods[0]!.id) }]);
      const file = (await client.readResource({ uri: `webstylebook://design-md/${styleId}` })).contents[0]!.text as string;
      expect(file, styleId).toContain(moods[0]!.feel);
    }
    // Light, dark or both: a mood on the other kind of ground trades its two, and every pair stays readable.
    for (const styleId of STYLE_IDS) {
      for (const colorMode of ['light', 'dark'] as const) {
        const alone = await tokens({ primaryStyleId: styleId, colorMode });
        expect(groundMode(alone.visualContract.colors.canvas!), `${styleId} ${colorMode}`).toBe(colorMode);
        expect(alone.warnings.filter((line) => line.includes('requires 4.5:1') || line.includes('requires 3:1')), `${styleId} ${colorMode}`).toEqual([]);
      }
      const pair = (await tokens({ primaryStyleId: styleId, colorMode: 'both' })) as unknown as { warnings: string[]; visualContract: Record<'light' | 'dark', { mode: string; colors: Record<string, string> }> };
      for (const mode of ['light', 'dark'] as const) {
        expect(pair.visualContract[mode].mode).toBe(mode);
        expect(groundMode(pair.visualContract[mode].colors.canvas!), `${styleId} both ${mode}`).toBe(mode);
      }
      expect(pair.warnings.filter((line) => line.includes('requires 4.5:1') || line.includes('requires 3:1')), `${styleId} both`).toEqual([]);
    }
    // A shadow drawn in an ink names the ink, which changes with the mood.
    const print = JSON.parse((await client.readResource({ uri: 'webstylebook://styles/risograph-print' })).contents[0]!.text as string);
    expect(print.visualContract.shadows.md).toBe('5px 5px 0 var(--ink-1)');
    const box = await tokens({ primaryStyleId: 'fusion-bento-noir', mood: 'tea-hut' });
    expect(box.visualContract.shadows.md).toBe('0 46px 90px -52px color-mix(in srgb, var(--warm) 36%, transparent)');
    expect(print.moods).toEqual(styleMoods('risograph-print'));
  }, 60_000);

  it('asks compose_design_tokens for the color mode the brief requires, in a mood that is light or dark enough', () => {
    const mode = (constraints: string[], styleId: string) => (startUiDesign({ ...LANDING, constraints, styleId }, repo).next[0] as { arguments: { colorMode?: string } }).arguments.colorMode;
    expect(mode(['dark mode required'], 'mono-type')).toBe('dark');
    expect(mode(['light and dark mode'], 'mono-type')).toBe('both');
    expect(mode(['dark mode required'], 'quiet-utility')).toBe('dark');
    for (const styleId of ['quiet-utility', 'bento-bloom']) {
      const [first] = startUiDesign({ ...LANDING, constraints: ['dark mode required'], styleId }, repo).style.moods;
      expect(groundMode(first!.colors.ground), styleId).toBe('dark');
    }
    expect(mode([], 'mono-type')).toBeUndefined();
  });

  it('names what would separate tied directions', () => {
    const result = startUiDesign({ productDescription: 'Wedding invitation' }, repo);
    expect(result.tiedTop).toBe(true);
    expect(result).toMatchObject({ toSeparate: ['tone', 'productType', 'primaryTasks'] });
    expect(renderStartUiDesign(result)).toContain('top tied; pass tone, productType, primaryTasks to separate them');
  });

  it('say when no page role is known instead of guessing one', () => {
    const result = startUiDesign({ productDescription: 'Team analytics', productType: 'data-analytics' }, repo);
    expect(result.page.pageRole).toBeNull();
    expect(result.photos).toMatchObject({ use: false });
    expect(result.copy.watch).toHaveLength(5);
  });

  it('carry the font code, photo slots, copy watch list and next calls in the text fallback', async () => {
    const result = await call({ ...LANDING, pageRole: 'restaurant-local', productType: 'other', locale: 'en' });
    const text = (result.content as Array<{ type: string; text: string }>)[0]!.text;
    expect(text).toMatch(/^# Start: /);
    expect(text).toContain('```html');
    expect(text).toContain('- offer (own photo):');
    expect(text).toContain('Buttons: ');
    const landing = ((await call({ ...LANDING, locale: 'en' })).content as Array<{ text: string }>)[0]!.text;
    expect(landing).toMatch(/- Never en-[a-z-]+: "/);
    expect(text).toContain('1. compose_design_tokens {"primaryStyleId":');
  });
});
