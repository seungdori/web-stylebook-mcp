// Compiles the website's MCP artifacts in memory with the website's own compiler and toolchain, so a check compares
// the bundled snapshot with the website source itself. The website writes these artifacts to packages/mcp/generated/,
// which git ignores there: that folder keeps whatever the last `npm run mcp:catalog` wrote, however old.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const COMPILE = [
  "const { compileCatalog } = await import('./scripts/generate-mcp-catalog.mts');",
  'const out = compileCatalog();',
  'process.stdout.write(JSON.stringify({ catalog: out.catalogJson, manifest: out.manifestJson, visualContracts: out.visualContractsJson }));',
].join('\n');

/** The three artifacts as the website's generator would write them, byte for byte. Nothing is written. */
export function compileWebsiteArtifacts(website) {
  const tsx = join(website, 'node_modules', '.bin', 'tsx');
  if (!existsSync(join(website, 'scripts', 'generate-mcp-catalog.mts'))) {
    throw new Error(`${website} is not a website checkout: scripts/generate-mcp-catalog.mts is missing`);
  }
  if (!existsSync(tsx)) throw new Error(`${tsx} is missing: run npm ci in the website checkout`);
  let stdout;
  try {
    stdout = execFileSync(tsx, ['--input-type=module', '--eval', COMPILE], {
      cwd: website, maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8',
    });
  } catch (error) {
    throw new Error(`the website catalog did not compile:\n${String(error.stderr ?? error.message).trim()}`);
  }
  const out = JSON.parse(stdout);
  return {
    catalog: Buffer.from(out.catalog, 'utf8'),
    manifest: Buffer.from(out.manifest, 'utf8'),
    visualContracts: Buffer.from(out.visualContracts, 'utf8'),
  };
}

/** The website commit and whether its working tree has changes the compile included; null outside git. */
export function websiteRevision(website) {
  try {
    const git = (...args) => execFileSync('git', ['-C', website, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    return { commit: git('rev-parse', '--short', 'HEAD'), dirty: git('status', '--porcelain', '--untracked-files=no') !== '' };
  } catch {
    return null;
  }
}

export function describeRevision(website, revision) {
  if (!revision) return website;
  return `${website} at ${revision.commit}${revision.dirty ? ' with uncommitted changes' : ''}`;
}
