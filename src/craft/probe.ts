import { CRAFT_MEASURE_SCHEMA, type CraftScript } from './types.js';
import { uxMeasure } from '../ux/probe.js';

/**
 * The craft probe: a script the host runs in the rendered page (Playwright page.evaluate, DevTools, a test runner) to
 * measure type, line breaks, color, spacing and assets for audit_rendered_craft. The server never runs it and never
 * sees the page; it only judges the JSON the probe returns.
 *
 * The probe is assembled from the functions below with Function.prototype.toString, so each stays self-contained:
 * no imports, no module constants, nothing a compiler would have to rewrite. The pure ones are unit-tested in Node.
 */
export const CRAFT_PROBE_VERSION = '4';
export const CRAFT_PROBE_URI = 'webstylebook://craft/probe.js';
/**
 * Last-line bands the probe applies in the page and audit_rendered_craft applies again (CRAFT_BANDS): a heading's last
 * line under headingLastShare of its longest line, or one word under lastWordShare of it; a short paragraph's one word
 * under lastWordShare. craftProbeSource passes them in, so the two cannot drift apart.
 */
export const CRAFT_LINE_BANDS = { headingLastShare: 0.3, lastWordShare: 0.5 } as const;

/** Letters per script in a string. */
export function scriptCounts(text: string) {
  let latin = 0, hangul = 0, kana = 0, han = 0;
  for (const ch of text) {
    const c = ch.codePointAt(0) ?? 0;
    if ((c >= 0x41 && c <= 0x5a) || (c >= 0x61 && c <= 0x7a) || (c >= 0xc0 && c <= 0x24f)) latin++;
    else if ((c >= 0xac00 && c <= 0xd7a3) || (c >= 0x1100 && c <= 0x11ff) || (c >= 0x3130 && c <= 0x318f)) hangul++;
    else if (isKana(ch)) kana++;
    else if (c >= 0x4e00 && c <= 0x9fff) han++;
  }
  return { latin, hangul, kana, han };
}

/** Hiragana and katakana letters, without the middle dot, voicing marks and other kana punctuation. */
export function isKana(ch: string): boolean {
  const c = ch.codePointAt(0) ?? 0;
  return (c >= 0x3041 && c <= 0x3096) || (c >= 0x309d && c <= 0x309f) || (c >= 0x30a1 && c <= 0x30fa) || (c >= 0x30fc && c <= 0x30ff);
}

/** The dominant script: 60% of the letters, or mixed. Japanese counts as kana when any kana appears. */
export function scriptOf(counts: { latin: number; hangul: number; kana: number; han: number }): CraftScript {
  const total = counts.latin + counts.hangul + counts.kana + counts.han;
  if (!total) return 'other';
  if (counts.latin / total >= 0.6) return 'latin';
  if (counts.hangul / total >= 0.6) return 'hangul';
  if ((counts.kana + counts.han) / total >= 0.6) return counts.kana ? 'kana' : 'han';
  return 'mixed';
}

export function isHangul(ch: string): boolean {
  const c = ch.codePointAt(0) ?? 0;
  return (c >= 0xac00 && c <= 0xd7a3) || (c >= 0x1100 && c <= 0x11ff) || (c >= 0x3130 && c <= 0x318f);
}

/** OKLCH of an sRGB color (0-255 channels): lightness 0-1, chroma, hue in degrees. */
export function oklchOf(r: number, g: number, b: number) {
  const lin = (v: number) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); };
  const R = lin(r), G = lin(g), B = lin(b);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const Bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  let h = (Math.atan2(Bb, A) * 180) / Math.PI;
  if (h < 0) h += 360;
  return { l: L, c: Math.sqrt(A * A + Bb * Bb), h };
}

/** Distance between two hues on the color wheel, degrees. */
export function hueDistance(a: number, b: number): number {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

/** Greedy hue clusters: heaviest first, each joins the first cluster within `spread` degrees of its seed. */
export function clusterHues<T extends { hue: number; weight: number }>(entries: T[], spread: number) {
  const clusters: Array<{ hue: number; weight: number; members: T[] }> = [];
  for (const entry of [...entries].sort((a, b) => b.weight - a.weight)) {
    const near = clusters.find((cluster) => hueDistance(cluster.hue, entry.hue) <= spread);
    if (near) { near.members.push(entry); near.weight += entry.weight; } else clusters.push({ hue: entry.hue, weight: entry.weight, members: [entry] });
  }
  return clusters;
}

/**
 * Group laid-out characters into lines. A character starts a new line when it sits below and to the left of the one
 * before it. Entries without a box (spaces, <br>, block boundaries) only mark that a break there falls between words.
 */
export function splitLines(chars: Array<{ ch: string; left?: number; right?: number; top?: number; bottom?: number }>) {
  const lines: Array<{ text: string; left: number; right: number; top: number; bottom: number; breakBefore: { prev: string; next: string; space: boolean } | null }> = [];
  let current: (typeof lines)[number] | null = null;
  let prev: { ch: string; left: number; top: number } | null = null;
  let gap = false;
  for (const c of chars) {
    if (c.left === undefined || c.right === undefined || c.top === undefined || c.bottom === undefined) {
      gap = true;
      if (current && !current.text.endsWith(' ')) current.text += ' ';
      continue;
    }
    const wrapped = prev !== null && c.left < prev.left - 1 && c.top > prev.top + 1;
    if (!current || wrapped) {
      current = { text: '', left: c.left, right: c.right, top: c.top, bottom: c.bottom, breakBefore: wrapped && prev ? { prev: prev.ch, next: c.ch, space: gap } : null };
      lines.push(current);
    }
    current.text += c.ch;
    current.left = Math.min(current.left, c.left);
    current.right = Math.max(current.right, c.right);
    current.top = Math.min(current.top, c.top);
    current.bottom = Math.max(current.bottom, c.bottom);
    prev = { ch: c.ch, left: c.left, top: c.top };
    gap = false;
  }
  for (const line of lines) line.text = line.text.trim();
  return lines;
}

/** Words on a line: space-separated for Latin and Korean, characters for Japanese and Chinese. */
export function wordsOn(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  const counts = scriptCounts(trimmed);
  if (counts.kana + counts.han > counts.latin + counts.hangul && !/\s/.test(trimmed)) return Array.from(trimmed).length;
  return trimmed.split(/\s+/).length;
}

/** Whether a CSS unicode-range ("U+0-7F, U+AC00-D7A3, U+4??") includes a code point. */
export function inUnicodeRange(range: string, cp: number): boolean {
  for (const part of range.split(',')) {
    const m = /^\s*U\+([0-9A-F?]+)(?:-([0-9A-F]+))?\s*$/i.exec(part);
    if (!m) continue;
    const start = m[1]!;
    const lo = parseInt(start.replace(/\?/g, '0'), 16);
    const hi = m[2] ? parseInt(m[2], 16) : parseInt(start.replace(/\?/g, 'F'), 16);
    if (cp >= lo && cp <= hi) return true;
  }
  return false;
}

/** The length of the rightmost run of inked pixels in one row of RGBA data (alpha over 128): the right stem of l, 이 or イ. */
export function rightmostRun(rgba: ArrayLike<number>, width: number, row: number): number {
  let run = 0;
  for (let x = width - 1; x >= 0; x--) {
    if ((rgba[(row * width + x) * 4 + 3] ?? 0) > 128) run++;
    else if (run) break;
  }
  return run;
}

/** The DOM part of the probe. `doc` and `win` are the page's document and window; `bands` is CRAFT_LINE_BANDS. */
export async function craftMeasure(doc: any, win: any, bands: { headingLastShare: number; lastWordShare: number }) {
  const LIMITS: string[] = [];
  if (doc.fonts && doc.fonts.ready) { try { await doc.fonts.ready; } catch { /* measured anyway */ } }
  const fontsReady = !doc.fonts || doc.fonts.status === 'loaded';
  const root = doc.documentElement;
  const body = doc.body;
  const scrollX = win.scrollX || 0, scrollY = win.scrollY || 0;
  const styleCache = new Map<any, any>();
  const css = (el: any) => { let s = styleCache.get(el); if (!s) { s = win.getComputedStyle(el); styleCache.set(el, s); } return s; };
  const round = (v: number, step: number) => Number((Math.round(v / step) * step).toFixed(4));
  const short = (v: string, n: number) => (v.length > n ? `${v.slice(0, n - 1)}…` : v);
  const firstFamily = (stack: string) => (stack.split(',')[0] || '').trim().replace(/^["']|["']$/g, '').slice(0, 120);
  const GENERIC = new Set(['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'ui-serif', 'ui-sans-serif', 'ui-monospace', 'ui-rounded', '-apple-system', 'blinkmacsystemfont', 'math', 'emoji']);
  const SYSTEM = new Set(['helvetica', 'helvetica neue', 'arial', 'segoe ui', 'roboto', 'times', 'times new roman', 'georgia', 'verdana', 'tahoma', 'trebuchet ms', 'sf pro', 'sf pro text', 'sf pro display', '.sf ns',
    'apple sd gothic neo', 'applesdgothicneo', 'malgun gothic', '맑은 고딕', 'dotum', '돋움', 'gulim', '굴림', 'batang', '바탕', 'applemyungjo', 'hiragino sans', 'hiragino kaku gothic pron', 'hiragino mincho pron', 'yu gothic', 'yugothic', '游ゴシック', 'meiryo', 'メイリオ', 'ms gothic', 'ms pgothic']);
  const selectorOf = (el: any) => {
    const parts: string[] = [];
    let e = el;
    for (let depth = 0; e && e.nodeType === 1 && depth < 3; depth++) {
      if (e.id && /^[A-Za-z][\w-]*$/.test(e.id)) { parts.unshift(`#${e.id}`); break; }
      const tag = e.tagName.toLowerCase();
      const cls = typeof e.className === 'string' ? e.className.trim().split(/\s+/).find((c: string) => /^[A-Za-z_-][\w-]*$/.test(c) && c.length < 32) : undefined;
      parts.unshift(cls ? `${tag}.${cls}` : tag);
      if (tag === 'body') break;
      e = e.parentElement;
    }
    const sel = parts.join(' > ');
    return sel.length > 200 ? `${sel.slice(0, 199)}…` : sel;
  };
  const rectOf = (el: any) => el.getBoundingClientRect();
  // Opacity multiplies down the tree, so a child of a faded-out section is invisible too.
  const opacityCache = new Map<any, number>();
  const opacityOf = (el: any): number => {
    if (!el || el.nodeType !== 1) return 1;
    let o = opacityCache.get(el);
    if (o === undefined) { o = (parseFloat(css(el).opacity) || 0) * opacityOf(el.parentElement); opacityCache.set(el, o); }
    return o;
  };
  const visible = (el: any) => {
    const s = css(el);
    if (s.display === 'none' || s.visibility === 'hidden' || s.visibility === 'collapse' || opacityOf(el) < 0.05) return false;
    const r = rectOf(el);
    return r.width > 1 && r.height > 1 && r.right > -scrollX && r.bottom > -scrollY;
  };
  let hiddenChars = 0;
  const PROSE = new Set(['p', 'li', 'dd', 'blockquote', 'td', 'figcaption']);
  const SKIP = new Set(['script', 'style', 'noscript', 'template', 'svg', 'textarea', 'select', 'option', 'input', 'iframe', 'canvas', 'video', 'audio', 'img', 'picture', 'head', 'title', 'meta', 'link']);
  const blockCache = new Map<any, any>();
  const blockOf = (el: any) => {
    if (blockCache.has(el)) return blockCache.get(el);
    let e = el;
    while (e && e !== body && css(e).display.startsWith('inline') && css(e).display !== 'inline-block' && css(e).display !== 'inline-flex' && css(e).display !== 'inline-grid') e = e.parentElement;
    const block = e || el;
    blockCache.set(el, block);
    return block;
  };
  const canvas = doc.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const widthOf = (font: string, sample: string) => { ctx.font = font; return ctx.measureText(sample).width; };

  // 1. Text: own text of each visible element, grouped into styles; blocks for the line analysis.
  const all = Array.from(body ? body.querySelectorAll('*') : []);
  if (all.length > 6000) LIMITS.push(`elements: measured the first 6000 of ${all.length}`);
  const elements = all.slice(0, 6000) as any[];
  const styles = new Map<string, any>();
  const blocks = new Map<any, any>();
  const stacks = new Map<string, any>();
  let totalChars = 0;
  const textColor = new Map<string, number>();
  for (const el of elements) {
    const tag = el.tagName.toLowerCase();
    if (SKIP.has(tag) || el.closest('svg')) continue;
    let own = '';
    for (const node of el.childNodes) if (node.nodeType === 3) own += node.data;
    own = own.replace(/\s+/g, ' ').trim();
    if (!own || !/[\p{L}\p{N}]/u.test(own)) continue;
    if (!visible(el)) {
      const hs = css(el);
      if (hs.display !== 'none' && hs.visibility === 'visible' && opacityOf(el) < 0.05) hiddenChars += Array.from(own).length;
      continue;
    }
    const s = css(el);
    const size = parseFloat(s.fontSize) || 16;
    const weight = parseInt(s.fontWeight, 10) || 400;
    const ls = s.letterSpacing === 'normal' ? 0 : (parseFloat(s.letterSpacing) || 0) / size;
    const lh = s.lineHeight === 'normal' ? null : (parseFloat(s.lineHeight) || 0) / size;
    const counts = scriptCounts(own);
    const letters = own.replace(/[^\p{L}]/gu, '');
    // An uppercase setting, or an all-caps phrase; a lone acronym such as API or NEW is not an all-caps setting.
    const caps = (s.textTransform === 'uppercase' && counts.latin >= 2) || (counts.latin >= 6 && / /.test(own) && letters === letters.toUpperCase() && counts.hangul + counts.kana + counts.han === 0);
    const mono = /mono|courier|consolas|menlo/i.test(s.fontFamily) || ['code', 'pre', 'kbd', 'samp'].includes(tag) || !!el.closest('pre, code');
    const block = blockOf(el);
    const blockTag = block.tagName.toLowerCase();
    const blockText = (block.textContent || '').replace(/\s+/g, ' ').trim();
    const headingTag = !!el.closest('h1, h2, h3, h4, h5, h6, [role="heading"]');
    const role = headingTag || (size >= 24 && blockText.length <= 140) ? 'heading'
      : size <= 24 && ((PROSE.has(blockTag) && blockText.length >= 40) || blockText.length >= 100) ? 'body' : 'label';
    const script = scriptOf(counts);
    const chars = Array.from(own).length;
    totalChars += chars;
    const key = [round(size, 0.5), weight, s.fontStyle === 'normal' ? '' : 'i', firstFamily(s.fontFamily), round(ls, 0.005), lh === null ? 'n' : round(lh, 0.05), caps, mono, script, role].join('|');
    let group = styles.get(key);
    if (!group) {
      group = { size: round(size, 0.5), weight, ...(s.fontStyle === 'normal' ? {} : { italic: true }), family: firstFamily(s.fontFamily), ls: round(ls, 0.001), lh: lh === null ? null : round(lh, 0.01), caps, mono, script, role, count: 0, chars: 0, multiLine: 0, sample: selectorOf(el), pitches: [] as number[] };
      styles.set(key, group);
    }
    group.count++;
    group.chars += chars;
    if (!blocks.has(block)) blocks.set(block, { block, role, size, group, heading: role === 'heading', prose: PROSE.has(blockTag) });
    // Syntax-highlighted code carries data colors, not accents.
    if (!mono) textColor.set(s.color, (textColor.get(s.color) || 0) + chars);
    for (const scriptName of ['latin', 'hangul', 'kana'] as const) {
      const n = scriptName === 'kana' ? counts.kana + counts.han : counts[scriptName];
      if (!n) continue;
      const stackKey = `${s.fontFamily}|${scriptName}`;
      let entry = stacks.get(stackKey);
      if (!entry) { entry = { stack: s.fontFamily, script: scriptName, sample: new Set<string>(), weights: new Set<number>(), italic: false, roles: new Set<string>(), chars: 0, synthesisOff: false }; stacks.set(stackKey, entry); }
      for (const ch of own) if (entry.sample.size < 24 && (scriptName === 'latin' ? /[A-Za-z]/.test(ch) : scriptName === 'hangul' ? isHangul(ch) : isKana(ch) || /[\u4e00-\u9fff]/.test(ch))) entry.sample.add(ch);
      entry.weights.add(weight);
      if (s.fontStyle !== 'normal') entry.italic = true;
      entry.roles.add(role);
      entry.chars += n;
      if ((s.fontSynthesisWeight || s.fontSynthesis || '').includes('none')) entry.synthesisOff = true;
    }
  }

  // 2. Lines: character boxes of each heading and short block, at this viewport.
  const range = doc.createRange();
  const lines: any[] = [];
  const collisions: any[] = [];
  const blockList = Array.from(blocks.values()).filter((b: any) => b.heading || (b.block.textContent || '').length <= 700);
  if (blockList.length > 160) LIMITS.push(`lines: analysed 160 of ${blockList.length} text blocks`);
  for (const info of blockList.slice(0, 160) as any[]) {
    const chars: Array<{ ch: string; left?: number; right?: number; top?: number; bottom?: number }> = [];
    const walker = doc.createTreeWalker(info.block, 1 | 4);
    let node = walker.currentNode;
    let lastBlock: any = null;
    let count = 0;
    while ((node = walker.nextNode()) && count < 700) {
      if (node.nodeType === 1) {
        const t = node.tagName.toLowerCase();
        if (t === 'br') chars.push({ ch: ' ' });
        continue;
      }
      const parent = node.parentElement;
      if (!parent || SKIP.has(parent.tagName.toLowerCase()) || parent.closest('svg') || !visible(parent)) continue;
      const nodeBlock = blockOf(parent);
      if (lastBlock && nodeBlock !== lastBlock) chars.push({ ch: ' ' });
      lastBlock = nodeBlock;
      const data: string = node.data;
      for (let i = 0; i < data.length && count < 700; i++) {
        const ch = data[i]!;
        const code = ch.charCodeAt(0);
        if (code >= 0xdc00 && code <= 0xdfff) continue;
        if (/\s/.test(ch)) { chars.push({ ch: ' ' }); continue; }
        const end = code >= 0xd800 && code <= 0xdbff ? i + 2 : i + 1;
        range.setStart(node, i);
        range.setEnd(node, Math.min(end, data.length));
        const box = range.getClientRects()[0];
        count++;
        if (!box || box.width === 0) continue;
        chars.push({ ch: data.slice(i, end), left: box.left, right: box.right, top: box.top, bottom: box.bottom });
      }
    }
    const blockLines = splitLines(chars);
    if (blockLines.length < 2) continue;
    info.group.multiLine++;
    const tops = blockLines.map((line) => line.top);
    for (let i = 1; i < tops.length; i++) info.group.pitches.push((tops[i]! - tops[i - 1]!) / info.size);
    const sel = selectorOf(info.block);
    for (let i = 1; i < blockLines.length; i++) {
      const brk = blockLines[i]!.breakBefore;
      if (brk && !brk.space && isHangul(brk.prev) && isHangul(brk.next)) {
        lines.push({ kind: 'mid-word', sel, text: short(`${blockLines[i - 1]!.text.slice(-12)} / ${blockLines[i]!.text.slice(0, 12)}`, 40), lines: blockLines.length, heading: info.heading });
      }
    }
    const last = blockLines[blockLines.length - 1]!;
    const widest = Math.max(...blockLines.map((line) => line.right - line.left));
    const share = widest > 0 ? (last.right - last.left) / widest : 1;
    const words = wordsOn(last.text);
    if (info.heading && (share < bands.headingLastShare || (words === 1 && share < bands.lastWordShare))) {
      // Which heading rule the heading lacks: balance in any language; keep-all on Korean. Japanese and Chinese have no
      // spaces, so keep-all alone leaves them nowhere to break: they need auto-phrase or <wbr> at phrase boundaries.
      const s = css(info.block);
      const missing: string[] = [];
      if (!/balance|pretty/.test(`${s.textWrapStyle || ''} ${s.textWrap || ''}`)) missing.push('text-wrap: balance');
      const counts = scriptCounts(info.block.textContent || '');
      const wordBreak = s.wordBreak || '';
      if (counts.hangul > 0) { if (!/keep-all|auto-phrase/.test(wordBreak)) missing.push('word-break: keep-all'); }
      else if (counts.kana + counts.han > 0 && !/auto-phrase/.test(wordBreak) && !info.block.querySelector('wbr')) missing.push('word-break: auto-phrase');
      lines.push({ kind: 'heading-last', sel, text: short(last.text, 40), lines: blockLines.length, heading: true, share: Math.floor(share * 100) / 100, words, missing });
    } else if (!info.heading && info.prose && blockLines.length <= 3 && words === 1 && share < bands.lastWordShare) {
      lines.push({ kind: 'short-last', sel, text: short(last.text, 40), lines: blockLines.length, heading: false, share: Math.floor(share * 100) / 100, words });
    }
    // Ink overlap between adjacent lines where their characters also overlap horizontally.
    if (info.heading && info.size >= 20) {
      const s = css(info.block);
      const font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
      ctx.font = font;
      const byLine: Array<Array<{ left: number; right: number; asc: number; desc: number }>> = blockLines.map(() => []);
      let lineIndex = 0, prevBox: any = null;
      for (const c of chars) {
        if (c.left === undefined) continue;
        if (prevBox && c.left < prevBox.left - 1 && c.top! > prevBox.top + 1) lineIndex++;
        const m = ctx.measureText(c.ch);
        byLine[Math.min(lineIndex, byLine.length - 1)]!.push({ left: c.left, right: c.right!, asc: m.actualBoundingBoxAscent, desc: m.actualBoundingBoxDescent });
        prevBox = c;
      }
      let worst = 0;
      for (let i = 1; i < byLine.length; i++) {
        const pitch = tops[i]! - tops[i - 1]!;
        for (const upper of byLine[i - 1]!) for (const lower of byLine[i]!) {
          if (lower.right <= upper.left || lower.left >= upper.right) continue;
          worst = Math.max(worst, upper.desc + lower.asc - pitch);
        }
      }
      // Advance boxes are wider than ink, so a sliver of overlap is not a collision; past 3% of the size it shows.
      if (worst > Math.max(1.5, info.size * 0.03)) collisions.push({ sel, overlap: round(worst, 0.1), size: round(info.size, 0.5) });
    }
  }
  const styleList = Array.from(styles.values()).sort((a: any, b: any) => b.chars - a.chars);
  if (styleList.length > 30) LIMITS.push(`styles: kept the 30 largest of ${styleList.length}`);
  for (const g of styleList) {
    if (g.lh === null && g.pitches.length) { const p = [...g.pitches].sort((a: number, b: number) => a - b); g.lh = round(p[Math.floor(p.length / 2)]!, 0.01); }
    delete g.pitches;
  }

  // 3. Faces: which family of each stack draws each script, by comparing canvas widths against two fallbacks.
  const faceRules = new Map<string, Array<{ weights: [number, number]; italic: boolean; range: string }>>();
  if (doc.fonts) for (const face of doc.fonts) {
    if (face.status === 'error') continue;
    const family = String(face.family).replace(/^["']|["']$/g, '').toLowerCase();
    const parts = String(face.weight).split(/\s+/).map((w: string) => (w === 'normal' ? 400 : w === 'bold' ? 700 : parseInt(w, 10) || 400));
    const list = faceRules.get(family) || [];
    list.push({ weights: [parts[0]!, parts[1] ?? parts[0]!], italic: face.style !== 'normal', range: String(face.unicodeRange || 'U+0-10FFFF') });
    faceRules.set(family, list);
  }
  // Latin-only platform faces never draw Hangul or kana; CJK faces are known by name when no @font-face describes them.
  const LATIN_ONLY = new Set(['helvetica', 'helvetica neue', 'arial', 'segoe ui', 'roboto', 'times', 'times new roman', 'georgia', 'verdana', 'tahoma', 'trebuchet ms', 'inter', 'sf pro', 'sf pro text', 'sf pro display', 'blinkmacsystemfont', '-apple-system']);
  const CJK_NAME = /(\b(kr|jp|sc|tc|hk|cjk|suit)\b|korean|japanese|sd gothic|malgun|yu gothic|yu mincho|ms p?gothic|ms p?mincho|kaku gothic|mincho|myungjo|hangul|nanum|pretendard|spoqa|gmarket|dotum|gulim|batang|gungsuh|hiragino|meiryo|osaka|black han sans|dela gothic|dotgothic|kosugi|sawarabi|m plus|zen (kaku|maru|old)|ゴシック|明朝|고딕|명조|돋움|굴림|바탕)/i;
  // A family draws the sample when putting it in front of a generic changes the width differently from a family that
  // does not exist: both fall back the same way when the family lacks the glyphs, whatever the platform's fallback is.
  const baselines = new Map<string, [number, number]>();
  const offsets = (family: string, sample: string): [number, number] => {
    const q = `"${family.replace(/"/g, '')}"`;
    return [widthOf(`72px ${q}, monospace`, sample) - widthOf('72px monospace', sample), widthOf(`72px ${q}, serif`, sample) - widthOf('72px serif', sample)];
  };
  const widthDraws = (family: string, sample: string) => {
    let base = baselines.get(sample);
    if (!base) { base = offsets('__webstylebook_absent__', sample); baselines.set(sample, base); }
    const [m, s] = offsets(family, sample);
    return Math.abs(m - base[0]) > 0.3 || Math.abs(s - base[1]) > 0.3;
  };
  const draws = (family: string, sample: string, script: string) => {
    const lower = family.toLowerCase();
    if (GENERIC.has(lower)) return lower !== '-apple-system' && lower !== 'blinkmacsystemfont' || script === 'latin';
    if (script !== 'latin' && LATIN_ONLY.has(lower)) return false;
    const cp = sample.codePointAt(0) || 0x41;
    const rules = faceRules.get(lower);
    if (rules) {
      const explicit = rules.filter((r) => !/^U\+0+-10FFFF$/i.test(r.range.trim()));
      if (explicit.length) return explicit.some((r) => inUnicodeRange(r.range, cp));
      return widthDraws(family, sample);
    }
    if (script !== 'latin' && CJK_NAME.test(lower)) return true;
    return widthDraws(family, sample);
  };
  const faceUses = new Map<string, any>();
  for (const entry of stacks.values()) {
    const sample = Array.from(entry.sample).join('') || (entry.script === 'latin' ? 'Hamburgefonstiv' : entry.script === 'hangul' ? '한글다람쥐' : 'あいうえお');
    const families = entry.stack.split(',').map((f: string) => f.trim().replace(/^["']|["']$/g, '')).filter(Boolean).slice(0, 8);
    const face = families.find((family: string) => draws(family, sample, entry.script)) || families[families.length - 1] || 'serif';
    const lower = face.toLowerCase();
    const rules = faceRules.get(lower);
    const key = `${entry.script}|${face}`;
    let use = faceUses.get(key);
    if (!use) { use = { script: entry.script, face, system: !rules, defaultFace: !rules && (SYSTEM.has(lower) || GENERIC.has(lower)), weights: new Set<number>(), available: rules ? new Set<number>() : undefined, synthesized: new Set<string>(), roles: new Set<string>(), chars: 0, stacks: new Set<string>() }; faceUses.set(key, use); }
    use.stacks.add(entry.stack);
    for (const w of entry.weights) use.weights.add(w);
    for (const r of entry.roles) use.roles.add(r);
    use.chars += entry.chars;
    if (rules) {
      const cp = sample.codePointAt(0) || 0x41;
      const covering = rules.filter((r) => /^U\+0+-10FFFF$/i.test(r.range.trim()) || inUnicodeRange(r.range, cp));
      for (const rule of covering) { use.available.add(rule.weights[0]); use.available.add(rule.weights[1]); }
      const maxUpright = Math.max(...covering.filter((r) => !r.italic).map((r) => r.weights[1]), 0);
      if (!entry.synthesisOff) {
        for (const w of entry.weights) if (w >= 600 && maxUpright < 600 && maxUpright > 0) use.synthesized.add(String(w));
        if (entry.italic && !covering.some((r) => r.italic)) use.synthesized.add('italic');
      }
    }
  }
  const faces = Array.from(faceUses.values()).map((u: any) => ({
    script: u.script, face: u.face, system: u.system, defaultFace: u.defaultFace, weights: Array.from(u.weights).sort((a: any, b: any) => a - b),
    ...(u.available ? { available: Array.from(u.available).sort((a: any, b: any) => a - b) } : {}),
    synthesized: Array.from(u.synthesized), roles: Array.from(u.roles), chars: u.chars,
  })).sort((a: any, b: any) => b.chars - a.chars).slice(0, 24);

  // 4. Script pairs: a stack whose Latin and CJK text land on different faces, measured at 100px.
  const scriptPairs: any[] = [];
  const stem = (font: string, glyph: string) => {
    const size = 200;
    canvas.width = size; canvas.height = size;
    ctx.clearRect(0, 0, size, size);
    ctx.font = font; ctx.fillStyle = '#000'; ctx.textBaseline = 'alphabetic';
    const m = ctx.measureText(glyph);
    const base = 150;
    ctx.fillText(glyph, 20, base);
    const data = ctx.getImageData(0, 0, size, size).data;
    const runs = [0.35, 0.45, 0.55].map((f) => Math.round(base - m.actualBoundingBoxAscent * f)).filter((row) => row >= 0 && row < size)
      .map((row) => rightmostRun(data, size, row)).sort((a, b) => a - b);
    return runs[Math.floor(runs.length / 2)] || 0;
  };
  for (const entry of stacks.values()) {
    if (entry.script === 'latin' || scriptPairs.length >= 6) continue;
    const latinUse = Array.from(faceUses.values()).find((u: any) => u.script === 'latin' && u.stacks.has(entry.stack));
    const cjkUse = Array.from(faceUses.values()).find((u: any) => u.script === entry.script && u.stacks.has(entry.stack));
    if (!latinUse || !cjkUse || latinUse.face === cjkUse.face) continue;
    const weight = Math.max(...Array.from(entry.weights as Set<number>));
    const fontFor = (face: string, px: number) => `${weight} ${px}px ${GENERIC.has(face.toLowerCase()) ? face : `"${face.replace(/"/g, '')}"`}`;
    ctx.font = fontFor(latinUse.face, 100);
    const cap = ctx.measureText('H').actualBoundingBoxAscent;
    const glyphs = Array.from(entry.sample as Set<string>).filter((c) => (entry.script === 'hangul' ? isHangul(c) : isKana(c) || /[\u4e00-\u9fff]/.test(c))).slice(0, 8);
    // A few stray characters (a label, a symbol) do not make a pairing to judge, nor do labels alone such as a
    // language picker: the check is about Latin and CJK set together in headings or running text.
    if (entry.chars < 10 || glyphs.length < 3 || !(entry.roles.has('heading') || entry.roles.has('body'))) continue;
    ctx.font = fontFor(cjkUse.face, 100);
    const heights = glyphs.map((g) => { const m = ctx.measureText(g); return m.actualBoundingBoxAscent + m.actualBoundingBoxDescent; }).sort((a, b) => a - b);
    const height = heights[Math.floor(heights.length / 2)] || 0;
    const stemGlyph = entry.script === 'hangul' ? ['이', '니', '미', '디'].find((c) => entry.sample.has(c)) : ['イ', 'リ'].find((c) => entry.sample.has(c));
    const latinStem = stem(fontFor(latinUse.face, 100), 'l');
    const cjkStem = stemGlyph ? stem(fontFor(cjkUse.face, 100), stemGlyph) : 0;
    if (!cap || !height) continue;
    scriptPairs.push({ latin: latinUse.face, cjk: cjkUse.face, script: entry.script, weight, heightRatio: round(height / cap, 0.01), stemRatio: latinStem && cjkStem ? round(cjkStem / latinStem, 0.01) : null, sample: short(entry.stack, 60) });
  }

  // 5. Color: painted area of each background, nearest painting ancestor first; text color by characters.
  const pixel = doc.createElement('canvas');
  pixel.width = 1; pixel.height = 1;
  const pctx = pixel.getContext('2d', { willReadFrequently: true });
  const rgbCache = new Map<string, number[] | null>();
  const rgbOf = (value: string) => {
    if (rgbCache.has(value)) return rgbCache.get(value)!;
    let out: number[] | null = null;
    const m = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/.exec(value);
    if (m) out = [+m[1]!, +m[2]!, +m[3]!, m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : +m[4]];
    else if (value && value !== 'transparent') {
      pctx.clearRect(0, 0, 1, 1); pctx.fillStyle = '#000'; pctx.fillStyle = value; pctx.fillRect(0, 0, 1, 1);
      const d = pctx.getImageData(0, 0, 1, 1).data;
      out = [d[0], d[1], d[2], d[3] / 255];
    }
    rgbCache.set(value, out);
    return out;
  };
  const statusRe = /(^|[\s_-])(error|danger|warning|warn|success|invalid|alert|destructive|negative|positive)([\s_-]|$)/i;
  const isStatus = (el: any) => { let e = el; for (let i = 0; e && i < 4; i++, e = e.parentElement) { const role = e.getAttribute && e.getAttribute('role'); if (role === 'alert' || role === 'status' || (e.getAttribute && e.getAttribute('aria-invalid') === 'true') || (typeof e.className === 'string' && statusRe.test(e.className))) return true; } return false; };
  const pageW = Math.max(root.scrollWidth, root.clientWidth), pageH = Math.max(root.scrollHeight, root.clientHeight);
  const pageArea = pageW * pageH || 1;
  const paints = new Map<any, any>();
  for (const el of elements) {
    const tag = el.tagName.toLowerCase();
    if (tag === 'script' || tag === 'style' || el.closest('svg') && tag !== 'svg') continue;
    if (!visible(el)) continue;
    const s = css(el);
    const media = ['img', 'video', 'canvas', 'picture', 'iframe'].includes(tag) || /url\(/.test(s.backgroundImage);
    const bg = rgbOf(s.backgroundColor);
    const gradient = !media && /gradient\(/.test(s.backgroundImage) ? (s.backgroundImage.match(/rgba?\([^)]*\)|#[0-9a-f]{3,8}\b/gi) || []).map(rgbOf).filter(Boolean) : [];
    if (!media && !(bg && bg[3]! >= 0.4) && !gradient.length) continue;
    const r = rectOf(el);
    const left = Math.max(0, r.left + scrollX), top = Math.max(0, r.top + scrollY);
    const right = Math.min(pageW, r.right + scrollX), bottom = Math.min(pageH, r.bottom + scrollY);
    if (right <= left || bottom <= top) continue;
    paints.set(el, { el, left, top, right, bottom, media, color: bg && bg[3]! >= 0.4 ? bg : gradient[0] || null, status: isStatus(el), own: (right - left) * (bottom - top) });
  }
  for (const paint of paints.values()) {
    let e = paint.el.parentElement;
    while (e && !paints.has(e)) e = e.parentElement;
    if (!e) continue;
    const parent = paints.get(e);
    const w = Math.max(0, Math.min(parent.right, paint.right) - Math.max(parent.left, paint.left));
    const h = Math.max(0, Math.min(parent.bottom, paint.bottom) - Math.max(parent.top, paint.top));
    parent.own = Math.max(0, parent.own - w * h);
  }
  let neutral = 0, image = 0;
  const hueEntries: any[] = [];
  const covered = Array.from(paints.values()).filter((p: any) => { let e = p.el.parentElement; while (e && !paints.has(e)) e = e.parentElement; return !e; })
    .reduce((sum: number, p: any) => sum + (p.right - p.left) * (p.bottom - p.top), 0);
  // The canvas takes the root's background, or the body's when the root has none (CSS backgrounds propagation).
  const opaque = (value: string) => { const rgb = rgbOf(value); return rgb && rgb[3]! >= 0.4 ? rgb : null; };
  const canvasColor = opaque(css(root).backgroundColor) || (body && opaque(css(body).backgroundColor)) || [255, 255, 255, 1];
  const addColor = (rgb: number[], area: number, textChars: number, el: any, status: boolean) => {
    const o = oklchOf(rgb[0]!, rgb[1]!, rgb[2]!);
    if (o.c < 0.06 || o.l < 0.12 || o.l > 0.97) { neutral += area; return; }
    hueEntries.push({ hue: o.h, weight: area / pageArea + textChars / Math.max(totalChars, 1) * 0.05, area, text: textChars, sel: el ? selectorOf(el) : 'html', status });
  };
  if (!paints.has(root) && !paints.has(body)) addColor(canvasColor!, Math.max(0, pageArea - covered), 0, null, false);
  for (const paint of paints.values()) {
    if (paint.media) { image += paint.own; continue; }
    if (paint.color) addColor(paint.color, paint.own, 0, paint.el, paint.status);
  }
  // Probe 4: the theme the page was drawn in. matchMedia gives what the host emulated or the system asked for; the share
  // of the painted area (images left out) on a dark background tells whether the page followed it. A background is dark
  // when white text has more contrast on it than black: relative luminance under 0.179. With no background of its own,
  // the canvas is dark only when color-scheme lets the browser use its dark canvas.
  const matches = (query: string) => !!(win.matchMedia && win.matchMedia(query).matches);
  const colorScheme = `${css(root).colorScheme || 'normal'}`;
  const prefersDark = matches('(prefers-color-scheme: dark)');
  const channel = (v: number) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); };
  const isDark = (rgb: number[]) => 0.2126 * channel(rgb[0]!) + 0.7152 * channel(rgb[1]!) + 0.0722 * channel(rgb[2]!) < 0.179;
  const darkCanvas = /dark/.test(colorScheme) && (!/light/.test(colorScheme) || prefersDark);
  let darkArea = 0, lightArea = 0;
  const addTone = (rgb: number[], area: number) => { if (isDark(rgb)) darkArea += area; else lightArea += area; };
  if (!paints.has(root) && !paints.has(body)) addTone(darkCanvas ? [18, 18, 18, 1] : canvasColor!, Math.max(0, pageArea - covered));
  for (const paint of paints.values()) if (!paint.media && paint.color) addTone(paint.color, paint.own);
  const theme = { prefersDark, forcedColors: matches('(forced-colors: active)'), colorScheme, dark: round(darkArea / (darkArea + lightArea || 1), 0.001) };
  for (const [value, n] of textColor) {
    const rgb = rgbOf(value);
    if (!rgb || rgb[3]! < 0.4) continue;
    const o = oklchOf(rgb[0]!, rgb[1]!, rgb[2]!);
    if (o.c < 0.06 || o.l < 0.12 || o.l > 0.97) continue;
    const el = elements.find((e: any) => css(e).color === value && e.childNodes.length && visible(e));
    hueEntries.push({ hue: o.h, weight: n / Math.max(totalChars, 1) * 0.05, area: 0, text: n, sel: el ? selectorOf(el) : '', status: el ? isStatus(el) : false });
  }
  const hues = clusterHues(hueEntries, 20).map((cluster) => ({
    hue: Math.round(cluster.members[0].hue),
    area: round(cluster.members.reduce((sum: number, m: any) => sum + m.area, 0) / pageArea, 0.001),
    text: round(cluster.members.reduce((sum: number, m: any) => sum + m.text, 0) / Math.max(totalChars, 1), 0.001),
    status: cluster.members.every((m: any) => m.status),
    where: Array.from(new Set(cluster.members.map((m: any) => m.sel).filter(Boolean))).slice(0, 3),
  })).filter((h: any) => h.area >= 0.001 || h.text >= 0.005).slice(0, 8);

  // 6. Spacing: vertical margins, paddings and gaps of visible boxes.
  const spacing = new Map<number, number>();
  for (const el of elements) {
    const tag = el.tagName.toLowerCase();
    if (SKIP.has(tag) && tag !== 'img' && tag !== 'picture' || el.closest('svg')) continue;
    const s = css(el);
    if (s.display === 'none' || s.display === 'inline' || s.display === 'contents' || !visible(el)) continue;
    const values = [s.marginTop, s.marginBottom, s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft];
    if (/flex|grid/.test(s.display)) values.push(s.rowGap, s.columnGap);
    for (const v of values) {
      const px = parseFloat(v);
      if (!(px >= 2 && px <= 320)) continue;
      const k = round(px, 0.5);
      spacing.set(k, (spacing.get(k) || 0) + 1);
    }
  }
  const spacingList = Array.from(spacing.entries()).sort((a, b) => b[1] - a[1]).slice(0, 40);

  // 7. Icons, images, figures, decorations.
  const icons = new Map<string, any>();
  const figures: any[] = [];
  for (const svg of Array.from(body ? body.querySelectorAll('svg') : []) as any[]) {
    if (svg.parentElement && svg.parentElement.closest('svg') || !visible(svg)) continue;
    const r = rectOf(svg);
    const shapes = Array.from(svg.querySelectorAll('path, circle, rect, line, polyline, polygon, ellipse, use')) as any[];
    const aspect = r.height > 0 ? r.width / r.height : 0;
    const control = !!svg.closest('a, button, nav, li, label, summary, [role="button"], [role="menuitem"], [role="tab"]');
    if (r.width <= 40 && r.height <= 40 && r.width >= 12 && aspect >= 0.75 && aspect <= 1.33 && shapes.length <= 12 && control) {
      let stroked = 0, filled = 0;
      const widths: number[] = [];
      const vb = svg.viewBox && svg.viewBox.baseVal && svg.viewBox.baseVal.width ? svg.viewBox.baseVal.width : r.width;
      for (const shape of shapes) {
        const s = css(shape);
        const sw = parseFloat(s.strokeWidth) || 0;
        const px = s.vectorEffect === 'non-scaling-stroke' ? sw : sw * (r.width / vb);
        if (s.stroke && s.stroke !== 'none' && px >= 0.5 && parseFloat(s.strokeOpacity) !== 0) { stroked++; widths.push(px); }
        const fill = rgbOf(s.fill);
        if (s.fill && s.fill !== 'none' && (!fill || fill[3]! > 0) && parseFloat(s.fillOpacity) !== 0) filled++;
      }
      if (!stroked && !filled) continue;
      const mode = stroked && !filled ? 'stroke' : filled && !stroked ? 'fill' : stroked >= filled ? 'stroke' : 'fill';
      const sorted = widths.sort((a, b) => a - b);
      const strokePx = mode === 'stroke' && sorted.length ? round(sorted[Math.floor(sorted.length / 2)]!, 0.25) : null;
      const key = `${mode}|${round(Math.max(r.width, r.height), 2)}|${strokePx}`;
      const g = icons.get(key) || { mode, size: round(Math.max(r.width, r.height), 2), stroke: strokePx, count: 0, sample: selectorOf(svg) };
      g.count++;
      icons.set(key, g);
    } else if (r.width > 48 && r.height > 48 && Math.max(r.width, r.height) >= 100 && figures.length < 6) {
      const fonts = new Set<string>();
      for (const t of Array.from(svg.querySelectorAll('text')) as any[]) fonts.add(firstFamily(css(t).fontFamily));
      const hueSet = new Set<number>();
      for (const shape of shapes.slice(0, 400)) {
        const s = css(shape);
        for (const v of [s.fill, s.stroke]) {
          const rgb = v && v !== 'none' ? rgbOf(v) : null;
          if (!rgb || rgb[3]! < 0.3) continue;
          const o = oklchOf(rgb[0]!, rgb[1]!, rgb[2]!);
          if (o.c >= 0.06 && o.l >= 0.12 && o.l <= 0.97) hueSet.add(Math.round(o.h / 5) * 5);
        }
      }
      figures.push({ sel: selectorOf(svg), fonts: Array.from(fonts).slice(0, 6), hues: Array.from(hueSet).slice(0, 12) });
    }
  }
  for (const img of Array.from(body ? body.querySelectorAll('img') : []) as any[]) {
    const r = rectOf(img);
    if (r.width > 40 || r.height > 40 || r.width < 12 || !img.closest('a, button, nav, li, label') || !/\.svg(\?|#|$)/i.test(img.currentSrc || img.src || '') || !visible(img)) continue;
    const key = `img|${round(Math.max(r.width, r.height), 2)}|null`;
    const g = icons.get(key) || { mode: 'img', size: round(Math.max(r.width, r.height), 2), stroke: null, count: 0, sample: selectorOf(img) };
    g.count++;
    icons.set(key, g);
  }
  const images = new Map<string, any>();
  for (const el of elements) {
    const tag = el.tagName.toLowerCase();
    const s = css(el);
    const media = tag === 'img' || tag === 'video' || (tag !== 'body' && tag !== 'html' && /url\(/.test(s.backgroundImage));
    if (!media || !visible(el)) continue;
    const r = rectOf(el);
    if (r.width < 120 || r.height < 80) continue;
    if (el.closest('header, nav, footer') && r.width < 240) continue;
    let radius = parseFloat(s.borderTopLeftRadius) || 0;
    if (/%/.test(s.borderTopLeftRadius)) radius = (parseFloat(s.borderTopLeftRadius) / 100) * Math.min(r.width, r.height);
    // Filter function names only: drop arguments, including nested ones such as drop-shadow(0 1px 2px rgb(0 0 0)).
    const filterNames = (value: string) => (value.match(/[a-z-]+(?=\()/g) || []).filter((name) => !/^(rgba?|hsla?|oklch|oklab|lab|lch|color|var|calc)$/.test(name)).join(' ');
    let shadow = s.boxShadow !== 'none', border = parseFloat(s.borderTopWidth) > 0 && s.borderTopStyle !== 'none', filter = s.filter !== 'none' ? filterNames(s.filter) : '';
    let e = el.parentElement;
    for (let i = 0; e && i < 2; i++, e = e.parentElement) {
      const pr = rectOf(e), ps = css(e);
      if (Math.abs(pr.width - r.width) > 4 || Math.abs(pr.height - r.height) > 4) break;
      radius = Math.max(radius, parseFloat(ps.borderTopLeftRadius) || 0);
      shadow = shadow || ps.boxShadow !== 'none';
      border = border || (parseFloat(ps.borderTopWidth) > 0 && ps.borderTopStyle !== 'none');
      if (!filter && ps.filter !== 'none') filter = filterNames(ps.filter);
    }
    const min = Math.min(r.width, r.height);
    if (radius >= min * 0.45 && min <= 160) continue;
    const corner = radius <= 0.5 ? 'square' : radius <= 4 ? 'r-s' : radius <= 12 ? 'r-m' : radius <= 32 ? 'r-l' : 'r-xl';
    const treatment = short([corner, filter && `filter:${filter.trim()}`, shadow && 'shadow', border && 'border', s.mixBlendMode !== 'normal' && `blend:${s.mixBlendMode}`].filter(Boolean).join(' '), 100);
    const g = images.get(treatment) || { treatment, count: 0, sample: selectorOf(el) };
    g.count++;
    images.set(treatment, g);
  }
  const decorations: any[] = [];
  for (const el of elements) {
    if (decorations.length >= 24) break;
    const tag = el.tagName.toLowerCase();
    if (el.closest('button, a, nav, label, [role="button"]') || !visible(el)) continue;
    const r = rectOf(el);
    if (r.width < 48 || r.height < 48) continue;
    const s = css(el);
    const hidden = el.getAttribute('aria-hidden') === 'true' && !(el.parentElement && el.parentElement.closest('[aria-hidden="true"]'));
    const presentation = ['presentation', 'none'].includes(el.getAttribute('role') || '');
    const emptyAlt = tag === 'img' && el.getAttribute('alt') === '';
    const background = !hidden && !presentation && tag !== 'img' && s.backgroundImage !== 'none' && !(el.textContent || '').trim() && !el.querySelector('img, svg, video, canvas');
    const kind = hidden ? 'aria-hidden' : emptyAlt ? 'empty-alt' : presentation ? 'presentation' : background ? 'background' : '';
    const sel = selectorOf(el);
    if (kind && !decorations.some((d) => d.sel === sel && d.w === Math.round(r.width) && d.h === Math.round(r.height))) decorations.push({ sel, w: Math.round(r.width), h: Math.round(r.height), kind, area: r.width * r.height });
  }
  decorations.sort((a, b) => b.area - a.area);
  // Broken Korean words first, so the cap below never drops one for a short last line.
  lines.sort((a, b) => (a.kind === 'mid-word' ? 0 : 1) - (b.kind === 'mid-word' ? 0 : 1));

  // Probe 3: when the page scrolls sideways, the elements that stick out past the viewport from a parent that fits,
  // farthest first, so a fix can name them. Content inside a box that clips or scrolls sideways does not count.
  const overflowX = Math.max(0, root.scrollWidth - root.clientWidth);
  const overflowBy: Array<{ sel: string; px: number }> = [];
  if (overflowX > 1 && body) {
    const viewW = root.clientWidth;
    const all = Array.from(body.querySelectorAll('*')) as any[];
    if (all.length > 8000) LIMITS.push(`overflow: checked the first 8000 of ${all.length} elements`);
    const clipCache = new Map<any, boolean>();
    const clipped = (el: any): boolean => {
      const parent = el.parentElement;
      if (!parent || parent === body || parent === root) return false;
      let v = clipCache.get(parent);
      if (v === undefined) { v = /^(auto|scroll|hidden|clip)$/.test(css(parent).overflowX) || clipped(parent); clipCache.set(parent, v); }
      return v;
    };
    const past = (el: any) => rectOf(el).right + scrollX - viewW;
    for (const el of all.slice(0, 8000)) {
      const s = css(el);
      if (s.position === 'fixed' || s.display === 'none' || s.display === 'contents') continue;
      const r = rectOf(el);
      if (r.width <= 0 || r.height <= 0 || past(el) <= 1) continue;
      const parent = el.parentElement;
      if (parent && parent !== body && parent !== root && css(parent).display !== 'contents' && past(parent) > 1) continue;
      if (clipped(el)) continue;
      const sel = selectorOf(el);
      if (!overflowBy.some((o) => o.sel === sel)) overflowBy.push({ sel, px: Math.round(past(el)) });
    }
    overflowBy.sort((a, b) => b.px - a.px);
  }

  let inset: number | null = null;
  for (const info of blocks.values()) {
    if ((info.block.textContent || '').trim().length < 20) continue;
    const r = rectOf(info.block);
    if (r.width > 0 && (inset === null || r.left + scrollX < inset)) inset = Math.round(r.left + scrollX);
  }
  return {
    schema: 'webstylebook.craft-measure.v1', probeVersion: '4',
    viewport: { width: win.innerWidth, height: win.innerHeight }, lang: root.getAttribute('lang') || '', fontsReady,
    page: { width: pageW, height: pageH, overflowX, overflowBy: overflowBy.slice(0, 3), inset, hiddenChars },
    styles: styleList.slice(0, 30), faces, scriptPairs, lines: lines.slice(0, 16), collisions: collisions.slice(0, 8),
    color: { neutral: round(neutral / pageArea, 0.001), image: round(image / pageArea, 0.001), hues },
    theme,
    spacing: spacingList,
    icons: Array.from(icons.values()).sort((a: any, b: any) => b.count - a.count).slice(0, 12),
    images: Array.from(images.values()).sort((a: any, b: any) => b.count - a.count).slice(0, 8),
    figures,
    decorations: decorations.slice(0, 10).map(({ area: _area, ...rest }) => rest),
    limits: LIMITS,
    // Probe 2: what the page offers to act on, judged by audit_rendered_ux; probe 3 adds text contrast and focus,
    // judged by audit_rendered_checks.
    ux: uxMeasure(doc, win),
  };
}

const PROBE_FUNCTIONS = [scriptCounts, isKana, scriptOf, isHangul, oklchOf, hueDistance, clusterHues, splitLines, wordsOn, inUnicodeRange, rightmostRun, uxMeasure, craftMeasure];

export const CRAFT_PROBE_PLAYWRIGHT_URI = 'webstylebook://craft/probe-playwright.js';

/**
 * The probe as one expression that evaluates to a Promise of the measurement: pass it to page.evaluate, a DevTools
 * console or a browser extension's JavaScript tool. Indentation and comment-only lines are dropped to keep it small;
 * no statement spans a template literal, so line structure is kept and nothing else changes.
 */
export function craftProbeSource(): string {
  const body = PROBE_FUNCTIONS.map((fn) => fn.toString()).join('\n')
    .split('\n').map((line) => line.trim()).filter((line) => line && !line.startsWith('//')).join('\n');
  return `(async () => {\n${body}\nconst measurement = await craftMeasure(document, window, ${JSON.stringify(CRAFT_LINE_BANDS)});\nif (measurement.schema !== ${JSON.stringify(CRAFT_MEASURE_SCHEMA)}) throw new Error('craft probe schema mismatch');\nreturn measurement;\n})()`;
}

/** The probe wrapped as a Playwright function, for tools that run `async (page) => ...` code from a file. */
export function craftProbePlaywrightSource(): string {
  return `async (page) => page.evaluate(${JSON.stringify(craftProbeSource())})`;
}
