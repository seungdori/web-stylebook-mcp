// Independent review of "a style is a look, not a layout": what the MCP tools and resources actually return.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { CatalogRepository } from '../src/catalog/repository.js';
import { createWebStylebookServer } from '../src/server.js';
import { repoWithTwin } from './helpers/catalog-variants.js';

const LOCALES = ['en', 'ko', 'ja'] as const;
const repo = CatalogRepository.load();
const styles = repo.allStyles();
let client: Client;

beforeAll(async () => {
  const [a, b] = InMemoryTransport.createLinkedPair();
  client = new Client({ name: 'review-look', version: '0.0.0' });
  await Promise.all([createWebStylebookServer(repo).connect(a), client.connect(b)]);
});
afterAll(() => client.close());

const call = async (name: string, args: Record<string, unknown>): Promise<any> => {
  const result: any = await client.callTool({ name, arguments: args });
  if (result.isError) throw new Error(JSON.stringify(result.content).slice(0, 600));
  return result;
};
const styleResource = async (id: string, locale: string): Promise<string> =>
  ((await client.readResource({ uri: `webstylebook://styles/${id}?locale=${locale}` })) as any).contents[0].text;
const designMd = async (id: string, locale: string): Promise<string> =>
  JSON.stringify((await call('compose_design_tokens', { primaryStyleId: id, format: 'design-md', locale })).structuredContent);

describe('no output describes the page a style was drawn on', () => {
  // Where things sit on the website's page, taken from the served description of each style.
  const PLACEMENT: Record<string, Record<(typeof LOCALES)[number], string>> = {
    'notion-style': { en: 'page tree on the left', ko: '왼쪽에는 문서의 구조를', ja: '左に文書の構造' },
  };
  for (const [id, phrases] of Object.entries(PLACEMENT)) {
    for (const locale of LOCALES) {
      it(`${id} (${locale}) in DESIGN.md`, async () => {
        expect(await designMd(id, locale)).not.toContain(phrases[locale]);
      });
      it(`${id} (${locale}) in the style resource`, async () => {
        expect(await styleResource(id, locale)).not.toContain(phrases[locale]);
      });
    }
  }
  it.each([
    ['quiet-utility', 'Matching colors on the map'],
    ['runtime-signal', 'connect a map to several waveforms'],
    ['fusion-editorial-terminal', 'sits beside a map'],
    ['platform-core', 'layout pairs inputs with a live result'],
  ])('%s does not describe its example page in DESIGN.md', async (id, phrase) => {
    expect(await designMd(id, 'en')).not.toContain(phrase);
  });
});

describe('the look and the audit agree', () => {
  const SECOND_FACE: Record<string, string> = {
    'editorial-silence': 'Instrument Serif',
    'kinetic-pop': 'Shrikhand',
    'neon-drift': 'Anton',
    'earth-atelier': 'Instrument Serif',
    'duotone-bold': 'Anton',
    'fusion-grain-mono': 'Archivo Black',
  };
  it.each(Object.entries(SECOND_FACE))('%s: %s, which the look says to load, passes assets-font-choice', async (styleId, face) => {
    expect(await styleResource(styleId, 'en')).toContain(face);
    const css = `@import url("https://fonts.googleapis.com/css2?family=${face.replace(/ /g, '+')}&display=swap");h1{font-family:'${face}',serif}`;
    const { structuredContent } = await call('audit_page_structure', { html: '<main><section><h1>Plan the week</h1></section></main>', css: [css], styleId });
    const check = structuredContent.assets.checks.find((entry: any) => entry.checkId === 'assets-font-choice');
    expect(check).toMatchObject({ verdict: 'PASS' });
  });

});

describe('what replaced the catalog description', () => {
  it.each(LOCALES)('DESIGN.md gives the one-line look once in its Overview (%s)', async (locale) => {
    const { look } = JSON.parse(await styleResource('notion-style', locale));
    const { content } = (await call('compose_design_tokens', { primaryStyleId: 'notion-style', format: 'design-md', locale })).structuredContent;
    const overview = content.slice(content.indexOf('## Overview'), content.indexOf('## Colors'));
    expect(overview.split(look.essence).length - 1).toBe(1);
  });

  it('lists every style when a catalog holds one without a look', async () => {
    const [a, b] = InMemoryTransport.createLinkedPair();
    const other = new Client({ name: 'review-look-twin', version: '0.0.0' });
    await Promise.all([createWebStylebookServer(repoWithTwin(repo, 'notion-style')).connect(a), other.connect(b)]);
    const listed = JSON.parse(((await other.readResource({ uri: 'webstylebook://styles' })) as any).contents[0].text);
    expect(listed).toHaveLength(styles.length + 1);
    await other.close();
  });
});

describe('audit round trip', () => {
  const HTML = `<main><section><h1>Everything you need</h1><p>Built for teams.</p><a href="/x">Get started</a></section>
    <section><h2>Ready to get started?</h2><a href="/x">Start your free trial</a></section></main>`;
  const CSS = ['body{background:linear-gradient(#f0f,#0ff)}section{text-align:center}.x{border-radius:30px;box-shadow:0 8px 40px #0008}'];
  const exempt = [{ id: 'single-variant', reason: 'The shop sells one jar in one size.' }];
  const queries: Array<Record<string, unknown>> = [{}, { productType: 'commerce' }, { productType: 'commerce', mustHaveConditions: exempt }];
  for (const style of styles) queries.push({ styleId: style.id }, { styleId: style.id, productType: 'commerce', mustHaveConditions: exempt });

  it.each(LOCALES)('is accepted as it is, and a style never yields FIX_NOW (%s)', async (locale) => {
    for (const query of queries) {
      const audit = (await call('audit_page_structure', { html: HTML, css: CSS, locale, ...query })).structuredContent;
      const checked = (await call('validate_design_audit_result', {
        plan: { ...query, locale, includeGroups: ['structure'] },
        targets: [{ id: audit.results[0].targetId, surface: 'landing-page' }],
        evidence: audit.evidence,
        results: audit.results,
      })).structuredContent;
      const label = JSON.stringify(query);
      expect(checked.issues, label).toEqual([]);
      expect(checked.valid, label).toBe(true);
      const fixNow = checked.results.filter((r: any) => r.verdict === 'FIX_NOW').map((r: any) => r.checkId);
      expect(fixNow.filter((id: string) => !id.startsWith('structure-must-have-')), label).toEqual([]);
    }
  }, 60_000);
});

it('start_ui_design stays within 16 KiB for every style and locale', async () => {
  for (const { id } of styles) for (const locale of LOCALES) for (const pageRole of ['app-promo', 'product-detail', 'dashboard']) {
    const result = await call('start_ui_design', { productDescription: 'A page', styleId: id, locale, pageRole, productType: 'consumer-app' });
    expect(Buffer.byteLength(JSON.stringify(result)), `${id} ${locale} ${pageRole}`).toBeLessThanOrEqual(16_384);
  }
}, 60_000);
