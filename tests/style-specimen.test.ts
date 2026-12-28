// build_style_specimen: one HTML sheet per style and mood from the compose_design_tokens variables, captured by the
// host and checked back against its specimenHash. The server never renders or screenshots.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { CatalogRepository } from '../src/catalog/repository.js';
import { createWebStylebookServer } from '../src/server.js';
import { styleMoods } from '../src/structure/guidance.js';
import { SPECIMEN_BUDGET_BYTES, SPECIMEN_VIEWPORTS, buildStyleSpecimen, renderStyleSpecimen, type SpecimenCapture } from '../src/tokens/specimen.js';

const repo = CatalogRepository.load();
// The loops build every style in every mood (hundreds of sheets); deterministic, but slow under a loaded machine.
const LOOP_TIMEOUT = 60_000;
const capture = (specimenHash: string, width: number, extra: Partial<SpecimenCapture> = {}): SpecimenCapture => ({
  specimenHash, width, height: width === 390 ? 844 : 900, artifactRef: `shots/specimen-${width}.png`, fontsReady: true, ...extra,
});

describe('the specimen sheet', () => {
  it('shows every type role, the colors, the controls and a surface, with every variable it uses defined', () => {
    for (const style of repo.allStyles()) {
      for (const mood of [undefined, ...styleMoods(style.id).map((entry) => entry.id), 'original']) {
        const html = buildStyleSpecimen({ styleId: style.id, mood }, repo).html!;
        const declared = new Set([...html.matchAll(/(--[\w-]+):/g)].map((m) => m[1]));
        const used = new Set([...html.matchAll(/var\((--[\w-]+)/g)].map((m) => m[1]!));
        expect([...used].filter((name) => !declared.has(name)), `${style.id}/${mood}`).toEqual([]);
        expect(html, `${style.id}/${mood}`).toContain('.ws-spec-row{');
      }
    }
    const html = buildStyleSpecimen({ styleId: 'kinetic-pop' }, repo).html!;
    for (const role of ['display', 'heading', 'subheading', 'body', 'small', 'label', 'caption', 'data']) expect(html).toContain(`class="ws-type-${role}"`);
    expect(html.match(/class="ws-spec-swatch"/g)).toHaveLength(13);
    expect(html).toMatch(/<button class="ws-spec-btn primary" type="button" disabled>/);
    expect(html).toContain('<input class="ws-spec-input" type="email"');
    expect(html).toContain('<h1 class="ws-type-display">Kinetic Pop</h1>');
    expect(html).toContain('https://fonts.googleapis.com/css2?');
    expect(html).not.toMatch(/<script|<img/);
  }, LOOP_TIMEOUT);

  it('follows the locale and the mood, and its hash changes only with the sheet', () => {
    const en = buildStyleSpecimen({ styleId: 'platform-core' }, repo);
    expect(buildStyleSpecimen({ styleId: 'platform-core' }, repo).identity.specimenHash).toBe(en.identity.specimenHash);
    const ko = buildStyleSpecimen({ styleId: 'platform-core', locale: 'ko' }, repo);
    expect(ko.html).toContain('<html lang="ko">');
    expect(ko.html).toContain('주요 동작');
    expect(ko.identity.specimenHash).not.toBe(en.identity.specimenHash);
    const other = styleMoods('platform-core')[1]!.id;
    const moody = buildStyleSpecimen({ styleId: 'platform-core', mood: other }, repo);
    expect(moody.mood?.id).toBe(other);
    expect(moody.identity.specimenHash).not.toBe(en.identity.specimenHash);
    expect(buildStyleSpecimen({ styleId: 'platform-core', mood: 'original' }, repo).mood).toBeNull();
    expect(() => buildStyleSpecimen({ styleId: 'platform-core', mood: 'nope' }, repo)).toThrow(/has no mood 'nope'/);
  });

  it(`stays under ${SPECIMEN_BUDGET_BYTES / 1024} KiB for every style and mood in every language, with the html in both channels`, () => {
    for (const style of repo.allStyles()) for (const mood of [undefined, ...styleMoods(style.id).map((entry) => entry.id)]) for (const locale of ['en', 'ko', 'ja'] as const) {
      const result = buildStyleSpecimen({ styleId: style.id, mood, locale }, repo);
      const bytes = Buffer.byteLength(JSON.stringify({ content: [{ type: 'text', text: renderStyleSpecimen(result) }], structuredContent: result }));
      expect(bytes, `${style.id}/${mood}/${locale}`).toBeLessThan(SPECIMEN_BUDGET_BYTES);
    }
  }, LOOP_TIMEOUT);
});

describe('captures', () => {
  const hash = buildStyleSpecimen({ styleId: 'platform-core' }, repo).identity.specimenHash;

  it('plans two viewports and asks for both before it gives a reference', () => {
    const first = buildStyleSpecimen({ styleId: 'platform-core' }, repo);
    expect(first.capture.viewports).toEqual(SPECIMEN_VIEWPORTS);
    expect(first.captures).toBeUndefined();
    expect(first.reference).toBeUndefined();
    const half = buildStyleSpecimen({ styleId: 'platform-core', captures: [capture(hash, 390)] }, repo);
    expect(half.missing).toEqual([{ width: 1440, height: 900 }]);
    expect(half.reference).toBeUndefined();
    expect(half.html).toBeUndefined();
    expect(half.next.join(' ')).toContain('1440px');
  });

  it('reports each capture as ok, fonts-loading, duplicate, unplanned or stale, and cites only the ok ones', () => {
    const result = buildStyleSpecimen({
      styleId: 'platform-core',
      captures: [
        capture(hash, 390, { fontsReady: false, artifactRef: 'early.png' }), capture(hash, 390, { contentHash: `sha256:${'1'.repeat(64)}` }),
        capture(hash, 1440), capture(hash, 1440, { artifactRef: 'again.png' }), capture(hash, 800, { artifactRef: 'tablet.png' }),
      ],
    }, repo);
    expect(result.captures!.map((c) => c.status)).toEqual(['fonts-loading', 'ok', 'ok', 'duplicate', 'unplanned']);
    expect(result.missing).toEqual([]);
    expect(result.html).toBeUndefined();
    expect(result.reference).toEqual({
      styleId: 'platform-core', mood: result.mood!.id, specimenHash: hash,
      artifacts: [{ width: 390, artifactRef: 'shots/specimen-390.png', contentHash: `sha256:${'1'.repeat(64)}` }, { width: 1440, artifactRef: 'shots/specimen-1440.png' }],
    });
    expect(result.next.join(' ')).toContain('style-direction-is-visible');
    expect(renderStyleSpecimen(result)).toContain('reference: 390px shots/specimen-390.png, 1440px shots/specimen-1440.png');

    const stale = buildStyleSpecimen({ styleId: 'platform-core', captures: [capture(`sha256:${'0'.repeat(64)}`, 390), capture(hash, 1440)] }, repo);
    expect(stale.captures!.map((c) => c.status)).toEqual(['stale', 'ok']);
    expect(stale.html).toContain('<!doctype html>');
    expect(stale.reference).toBeUndefined();
  });
});

describe('build_style_specimen over MCP', () => {
  let client: Client;
  let server: ReturnType<typeof createWebStylebookServer>;
  beforeAll(async () => {
    server = createWebStylebookServer();
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    client = new Client({ name: 'style-specimen', version: '0.0.0' });
    await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
  });
  afterAll(async () => { await client?.close(); await server?.close(); });

  it('returns the html in both channels and links the style', async () => {
    const r = await client.callTool({ name: 'build_style_specimen', arguments: { styleId: 'platform-core', locale: 'ja' } });
    expect(r.isError).toBeFalsy();
    const content = r.content as Array<{ type: string; text?: string; uri?: string }>;
    expect(content[0]!.text).toContain('```html\n<!doctype html><html lang="ja">');
    expect((r.structuredContent as { html: string }).html).toContain('<html lang="ja">');
    expect(JSON.stringify(content)).toContain('webstylebook://styles/platform-core');
  });

  it('names the nearest style for an unknown one and rejects a malformed capture', async () => {
    const unknown = await client.callTool({ name: 'build_style_specimen', arguments: { styleId: 'platform-cor' } });
    expect(unknown.isError).toBe(true);
    expect(unknown.structuredContent).toMatchObject({ error: { code: 'STYLE_NOT_FOUND' } });
    expect(JSON.stringify(unknown.structuredContent)).toContain('platform-core');
    const bad = await client.callTool({ name: 'build_style_specimen', arguments: { styleId: 'platform-core', captures: [{ specimenHash: 'x', width: 390, height: 844, artifactRef: 'a.png', fontsReady: true, contentHash: 'nope' }] } });
    expect(bad.isError).toBe(true);
  });
});
