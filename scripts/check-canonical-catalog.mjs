// Compares the bundled catalog snapshot with a fresh compile of the website source. The compile runs in memory with
// the website's own toolchain; the website's packages/mcp/generated/ folder is never read, because it keeps whatever
// the last `npm run mcp:catalog` wrote there and so can agree with an old snapshot after the website has moved on.
//
//   npm run catalog:check-canonical [-- <website checkout>]   (default: WEB_STYLEBOOK_SOURCE_ROOT, then ../showcase)
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compileWebsiteArtifacts, describeRevision, websiteRevision } from './website-artifacts.mjs';

export const CATALOG_FILES = { 'catalog.v1.json': 'catalog', 'manifest.v1.json': 'manifest' };

const digest = (bytes) => createHash('sha256').update(bytes).digest('hex');
const show = (value) => (value === undefined ? '(absent)' : JSON.stringify(value).slice(0, 120));

/** JSON paths where two parsed documents differ, in document order, up to limit; total counts them all. */
export function jsonDifferences(bundled, canonical, limit = 20) {
  const paths = [];
  let total = 0;
  const walk = (a, b, path) => {
    const kind = (v) => (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v);
    if (kind(a) === kind(b) && (kind(a) === 'object' || kind(a) === 'array')) {
      const keys = kind(a) === 'array' ? [...Array(Math.max(a.length, b.length)).keys()] : [...new Set([...Object.keys(a), ...Object.keys(b)])];
      for (const key of keys) walk(a[key], b[key], kind(a) === 'array' ? `${path}[${key}]` : `${path}.${key}`);
      return;
    }
    if (a === b) return;
    total += 1;
    if (paths.length < limit) paths.push({ path, bundled: a, canonical: b });
  };
  walk(bundled, canonical, '$');
  return { total, paths };
}

export function checkCanonicalCatalog({ root, website, compile = compileWebsiteArtifacts }) {
  if (existsSync(join(website, 'catalog.v1.json'))) {
    throw new Error(`${website} holds generated files; pass the website checkout itself, so the check compiles its source instead of trusting a copy that may be old`);
  }
  const compiled = compile(website);
  const report = [];
  for (const [file, key] of Object.entries(CATALOG_FILES)) {
    const bundled = readFileSync(join(root, 'generated', file));
    const canonical = compiled[key];
    if (bundled.equals(canonical)) continue;
    let differences = null;
    try {
      differences = jsonDifferences(JSON.parse(bundled.toString('utf8')), JSON.parse(canonical.toString('utf8')));
    } catch {
      // Not JSON on one side: the digests below still say they differ.
    }
    report.push({ file, bundled: digest(bundled), canonical: digest(canonical), differences });
  }
  return report;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = join(dirname(fileURLToPath(import.meta.url)), '..');
  const website = resolve(process.argv[2] ?? process.env.WEB_STYLEBOOK_SOURCE_ROOT ?? join(root, '..', 'showcase'));
  const source = describeRevision(website, websiteRevision(website));
  let report;
  try {
    report = checkCanonicalCatalog({ root, website });
  } catch (error) {
    console.error(`[catalog-source] ${error.message}`);
    process.exit(2);
  }
  for (const { file, bundled, canonical, differences } of report) {
    console.error(`[catalog-source] ${file} differs from ${source}\n  canonical ${canonical}\n  bundled   ${bundled}`);
    if (!differences) continue;
    console.error(`  ${differences.total} value${differences.total === 1 ? '' : 's'} differ:`);
    for (const d of differences.paths) console.error(`  ${d.path}\n    bundled   ${show(d.bundled)}\n    canonical ${show(d.canonical)}`);
    if (differences.total > differences.paths.length) console.error(`  … and ${differences.total - differences.paths.length} more`);
  }
  if (report.length) {
    console.error('\nRun npm run mcp:catalog in the website checkout, then copy both generated files together.');
    process.exit(1);
  }
  console.error(`[catalog-source] bundled catalog matches a fresh compile of ${source}`);
}
