import { afterEach, describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkCanonicalCatalog, jsonDifferences } from '../scripts/check-canonical-catalog.mjs';
import { compileWebsiteArtifacts } from '../scripts/website-artifacts.mjs';

// 0.28.0 shipped a catalog older than the website (ten Korean reference fields in Japanese), and the check passed:
// it compared the bundle with the website's git-ignored output folder, which still held the old compile.
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const bundled = (file: string) => readFileSync(join(root, 'generated', file));

const folders: string[] = [];
afterEach(() => folders.splice(0).forEach((path) => rmSync(path, { recursive: true, force: true })));
function website() {
  const path = mkdtempSync(join(tmpdir(), 'webstylebook-canonical-'));
  folders.push(path);
  // The output folder agrees with the bundle, as the stale folder did.
  mkdirSync(join(path, 'packages/mcp/generated'), { recursive: true });
  for (const file of ['catalog.v1.json', 'manifest.v1.json']) writeFileSync(join(path, 'packages/mcp/generated', file), bundled(file));
  return path;
}

describe('catalog:check-canonical compares the bundle with a fresh compile of the website', () => {
  it('passes when the compile matches the bundle byte for byte', () => {
    const compile = () => ({ catalog: bundled('catalog.v1.json'), manifest: bundled('manifest.v1.json'), visualContracts: Buffer.alloc(0) });
    expect(checkCanonicalCatalog({ root, website: website(), compile })).toEqual([]);
  });

  it('reports a changed translation even when the website output folder still agrees with the bundle', () => {
    const catalog = JSON.parse(bundled('catalog.v1.json').toString('utf8'));
    catalog.data.referenceLibrary.references[3].analysis.palette.ko = '새 번역';
    const compile = () => ({ catalog: Buffer.from(JSON.stringify(catalog)), manifest: bundled('manifest.v1.json'), visualContracts: Buffer.alloc(0) });
    const report = checkCanonicalCatalog({ root, website: website(), compile });
    expect(report.map((entry: { file: string }) => entry.file)).toEqual(['catalog.v1.json']);
    expect(report[0].differences.total).toBe(1);
    expect(report[0].differences.paths[0]).toMatchObject({ path: '$.data.referenceLibrary.references[3].analysis.palette.ko', canonical: '새 번역' });
  });

  it('refuses a folder of generated files instead of trusting it', () => {
    const compile = () => { throw new Error('must not compile'); };
    expect(() => checkCanonicalCatalog({ root, website: join(website(), 'packages/mcp/generated'), compile })).toThrow(/holds generated files/);
  });

  it('stops with a clear message when the website checkout cannot compile', () => {
    expect(() => compileWebsiteArtifacts(website())).toThrow(/not a website checkout/);
    const checkout = website();
    mkdirSync(join(checkout, 'scripts'));
    writeFileSync(join(checkout, 'scripts/generate-mcp-catalog.mts'), '');
    expect(() => compileWebsiteArtifacts(checkout)).toThrow(/run npm ci in the website checkout/);
  });
});

describe('jsonDifferences', () => {
  it('lists changed, added and removed values by path, up to the limit, and counts them all', () => {
    const result = jsonDifferences({ a: 1, b: [1, 2], c: { d: 'x' } }, { a: 2, b: [1], c: { d: 'x', e: null } }, 2);
    expect(result.total).toBe(3);
    expect(result.paths).toEqual([
      { path: '$.a', bundled: 1, canonical: 2 },
      { path: '$.b[1]', bundled: 2, canonical: undefined },
    ]);
  });
});
