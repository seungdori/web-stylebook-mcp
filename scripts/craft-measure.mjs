/**
 * Measure pages with the craft probe in a local headless Chrome and, optionally, judge them with audit_rendered_craft.
 * A maintainer tool for calibrating the craft bands; it is not part of the package. No dependency: it drives Chrome
 * over the DevTools protocol with Node's built-in WebSocket (Node 22 or later). Run `npm run build` first.
 *
 *   node scripts/craft-measure.mjs --url https://example.com --widths 390,1440 --out /tmp/craft
 *   node scripts/craft-measure.mjs --url <page> --reference <ref1> --reference <ref2> --audit --page-role marketing-landing --locale ko
 *
 * Each page is scrolled to the end and back before the probe runs (--no-scroll skips it).
 * --media emulates CSS media features before the page loads, for the themes checks of audit_rendered_checks:
 * --media prefers-color-scheme=dark, --media forced-colors=active (repeat it for several). Without it the page gets
 * prefers-color-scheme: light, so the operating system's dark mode does not leak into the measurement.
 * CHROME_PATH overrides the browser. Each measurement is written to <out>/<slug>-<width>.json.
 */
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

const args = process.argv.slice(2);
const values = (flag) => args.flatMap((a, i) => (a === flag && args[i + 1] ? [args[i + 1]] : []));
const value = (flag, fallback) => values(flag)[0] ?? fallback;
const urls = values('--url');
const references = values('--reference');
const widths = value('--widths', '390,1440').split(',').map(Number).filter((w) => w > 0);
const out = value('--out', '');
const wait = Number(value('--wait', '1500'));
const height = Number(value('--height', '900'));
const media = Object.fromEntries([['prefers-color-scheme', 'light'], ...values('--media').map((pair) => pair.split('='))]);
if (Object.entries(media).some(([name, setting]) => !name || !setting)) { console.error('--media takes name=value, for example prefers-color-scheme=dark'); process.exit(2); }
const mediaSuffix = Object.entries(media).filter(([name, setting]) => !(name === 'prefers-color-scheme' && setting === 'light')).map(([, setting]) => `-${setting}`).join('');
if (!urls.length) {
  console.error('usage: node scripts/craft-measure.mjs --url <page> [--url …] [--reference <page> …] [--widths 390,1440] [--media name=value …] [--out dir] [--audit] [--page-role role] [--locale en|ko|ja]');
  process.exit(2);
}
if (typeof WebSocket !== 'function') { console.error('Node 22 or later is required (global WebSocket).'); process.exit(2); }

const { craftProbeSource } = await import('../dist/craft/probe.js');
const probe = craftProbeSource();
const chrome = process.env.CHROME_PATH ?? ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(existsSync);
if (!chrome) { console.error('Chrome not found; set CHROME_PATH.'); process.exit(2); }

const profile = mkdtempSync(join(tmpdir(), 'craft-chrome-'));
const browser = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
const cleanup = () => { try { browser.kill(); } catch { /* gone */ } try { rmSync(profile, { recursive: true, force: true }); } catch { /* best effort */ } };
process.on('exit', cleanup);
// A signal skips the exit handler, which would leave the headless Chrome running.
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, () => { cleanup(); process.exit(130); });

let port = '', path = '';
for (let i = 0; i < 100 && !port; i++) {
  await sleep(100);
  const file = join(profile, 'DevToolsActivePort');
  if (existsSync(file)) [port, path] = readFileSync(file, 'utf8').trim().split('\n');
}
if (!port) { console.error('Chrome did not open a DevTools port.'); process.exit(1); }

const ws = new WebSocket(`ws://127.0.0.1:${port}${path}`);
await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
let nextId = 0;
const pending = new Map();
const listeners = new Set();
ws.onmessage = (event) => {
  const msg = JSON.parse(String(event.data));
  if (msg.id && pending.has(msg.id)) { const { resolve, reject } = pending.get(msg.id); pending.delete(msg.id); msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result); }
  else for (const listener of listeners) listener(msg);
};
const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
  const id = ++nextId;
  pending.set(id, { resolve, reject });
  ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
});
const once = (method, sessionId, timeout) => new Promise((resolve) => {
  const timer = setTimeout(() => { listeners.delete(listener); resolve(null); }, timeout);
  const listener = (msg) => { if (msg.method === method && msg.sessionId === sessionId) { clearTimeout(timer); listeners.delete(listener); resolve(msg.params); } };
  listeners.add(listener);
});

async function measure(url, width) {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  try {
    await send('Page.enable', {}, sessionId);
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false }, sessionId);
    await send('Emulation.setEmulatedMedia', { features: Object.entries(media).map(([name, setting]) => ({ name, value: setting })) }, sessionId);
    const loaded = once('Page.loadEventFired', sessionId, 60_000);
    await send('Page.navigate', { url }, sessionId);
    await loaded;
    await sleep(wait);
    // Scroll to the end and back so content revealed on scroll is shown, as the craft guide asks.
    if (!args.includes('--no-scroll')) {
      // At most 60 steps: an endless feed keeps growing as it scrolls.
      await send('Runtime.evaluate', { expression: `(async () => { const step = innerHeight * 0.8; for (let i = 0, y = 0; i < 60 && y < document.documentElement.scrollHeight; i++, y += step) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); } scrollTo(0, 0); await new Promise((r) => setTimeout(r, ${wait})); })()`, awaitPromise: true }, sessionId);
    }
    const { result, exceptionDetails } = await send('Runtime.evaluate', { expression: probe, awaitPromise: true, returnByValue: true }, sessionId);
    if (exceptionDetails) throw new Error(`${url} @${width}: ${exceptionDetails.exception?.description ?? exceptionDetails.text}`);
    return { ...result.value, url };
  } finally {
    await send('Target.closeTarget', { targetId }).catch(() => {});
  }
}

// The readable part plus a hash of the whole URL, so long URLs that share a start do not overwrite each other.
const slug = (url) => `${url.replace(/^(https?|file):\/\//, '').replace(/[^\w.-]+/g, '_').replace(/_+$/, '').slice(-60)}-${createHash('sha256').update(url).digest('hex').slice(0, 8)}`;
const measureAll = async (list) => {
  const result = [];
  for (const url of list) {
    const measurements = [];
    for (const width of widths) {
      const m = await measure(url, width);
      measurements.push(m);
      if (out) { mkdirSync(out, { recursive: true }); writeFileSync(join(out, `${slug(url)}-${width}${mediaSuffix}.json`), `${JSON.stringify(m, null, 2)}\n`); }
      console.error(`measured ${url} @${width}: ${JSON.stringify(m).length} bytes${m.limits.length ? `; ${m.limits.join('; ')}` : ''}`);
    }
    result.push({ url, measurements });
  }
  return result;
};

try {
  const pages = await measureAll(urls);
  const refs = await measureAll(references);
  if (args.includes('--audit')) {
    const { auditRenderedCraft, renderCraftAudit } = await import('../dist/craft/evaluate.js');
    for (const page of pages) {
      const result = auditRenderedCraft({
        measurements: page.measurements.map((m) => ({ ...m, url: undefined })),
        reference: refs.map((r) => ({ name: slug(r.url), measurements: r.measurements })),
        locale: value('--locale', 'en'),
        ...(value('--page-role', '') ? { pageRole: value('--page-role', '') } : {}),
      });
      console.log(`\n# ${page.url}\n${renderCraftAudit(result)}`);
      if (out) writeFileSync(join(out, `${slug(page.url)}-audit.json`), `${JSON.stringify(result, null, 2)}\n`);
    }
  } else if (!out) {
    console.log(JSON.stringify([...pages, ...refs], null, 2));
  }
} finally {
  ws.close();
  cleanup();
}
