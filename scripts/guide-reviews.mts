// Keeps the looks in step with the website. A look is written by hand from the material, light and type of a style's
// specimen page, so a redesigned page leaves a look that still passes every other check while describing the old style.
// tests/fixtures/guide-reviews.v1.json records two fingerprints per style: `specimen`, the page at the synced website
// revision, and `reviewed`, the page the look was last checked against. tests/guide-reviews.test.ts fails while they differ.
//
//   npx tsx scripts/guide-reviews.mts sync <website-checkout>    record the pages of the website's committed HEAD
//   npx tsx scripts/guide-reviews.mts reviewed <style-id>...     after reading the page and updating its look
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, posix, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

interface GuideReviews {
  schema: 'webstylebook.guide-reviews.v1';
  source: string;
  sourceRevision: string;
  styles: Record<string, { specimen: string; reviewed: string | null }>;
}

const FILE = join(dirname(fileURLToPath(import.meta.url)), '..', 'tests', 'fixtures', 'guide-reviews.v1.json');
const REGISTRY = 'src/ported/registry.ts';
// Files outside this folder (the shared shell, fonts, translations) belong to every page, so they say nothing about one.
const PAGES = 'src/ported/pages';

const read = (): GuideReviews | undefined => (existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) as GuideReviews : undefined);
const write = (data: GuideReviews) => writeFileSync(FILE, `${JSON.stringify(data, null, 2)}\n`);

/** Reads the committed tree, never the working files, so the fingerprints belong to the revision they are stored with. */
function specimenFingerprints(website: string): { revision: string; prints: Record<string, string> } {
  const git = (...args: string[]) => execFileSync('git', ['-C', website, ...args], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const revision = git('rev-parse', 'HEAD').trim();
  const blobs = new Map(git('ls-tree', '-r', revision, PAGES).trim().split('\n').map((line) => {
    const [meta, path] = line.split('\t') as [string, string];
    return [path, meta.split(' ')[2]!];
  }));
  const importsOf = new Map<string, string[]>();
  const imports = (path: string): string[] => {
    const known = importsOf.get(path);
    if (known) return known;
    const found: string[] = [];
    if (/\.(?:tsx?|jsx?|css)$/.test(path)) {
      const code = git('show', `${revision}:${path}`);
      for (const match of code.matchAll(/(?:from\s*|import\s*\(?\s*|@import\s*|url\(\s*|new URL\(\s*)['"]?(\.{1,2}\/[^'")\s?]+)/g)) {
        const base = posix.normalize(posix.join(posix.dirname(path), match[1]!));
        const target = [base, `${base}.tsx`, `${base}.ts`, `${base}.css`, `${base}/index.tsx`, `${base}/index.ts`].find((file) => blobs.has(file));
        if (target) found.push(target);
        else if (base.startsWith(`${PAGES}/`)) throw new Error(`${path} imports ${match[1]}, which is not in ${revision}`);
      }
    }
    importsOf.set(path, found);
    return found;
  };
  const prints: Record<string, string> = {};
  for (const [, styleId, page] of git('show', `${revision}:${REGISTRY}`).matchAll(/'([a-z0-9-]+)': \{ path: '\.\/pages\/([^']+)'/g)) {
    const reached = new Set<string>();
    const queue = [`${PAGES}/${page}`];
    for (let path = queue.pop(); path; path = queue.pop()) {
      if (reached.has(path)) continue;
      if (!blobs.has(path)) throw new Error(`${styleId}: ${path} is not in ${revision}`);
      reached.add(path);
      queue.push(...imports(path));
    }
    const listing = [...reached].sort().map((path) => `${path} ${blobs.get(path)}`).join('\n');
    prints[styleId!] = `sha256:${createHash('sha256').update(listing).digest('hex')}`;
  }
  if (!Object.keys(prints).length) throw new Error(`no pages found in ${REGISTRY}; its format changed`);
  return { revision, prints };
}

const [command, ...args] = process.argv.slice(2);
if (command === 'sync' && args.length === 1) {
  const before = read();
  const { revision, prints } = specimenFingerprints(resolve(args[0]!));
  const styles = Object.fromEntries(Object.entries(prints).sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([id, specimen]) => [id, { specimen, reviewed: before?.styles[id]?.reviewed ?? null }]));
  write({ schema: 'webstylebook.guide-reviews.v1', source: 'https://github.com/seungdori/web-stylebook', sourceRevision: revision, styles });
  const stale = Object.entries(styles).filter(([, entry]) => entry.reviewed !== entry.specimen).map(([id]) => id);
  process.stderr.write(`[guides] ${Object.keys(styles).length} pages at ${revision}; to review: ${stale.join(', ') || 'none'}\n`);
} else if (command === 'reviewed' && args.length > 0) {
  const data = read();
  if (!data) throw new Error('run sync first');
  for (const id of args) {
    const entry = data.styles[id];
    if (!entry) throw new Error(`unknown style '${id}'`);
    entry.reviewed = entry.specimen;
  }
  write(data);
  process.stderr.write(`[guides] reviewed: ${args.join(', ')}\n`);
} else {
  process.stderr.write('usage: guide-reviews.mts sync <website-checkout> | reviewed <style-id>...\n');
  process.exitCode = 1;
}
