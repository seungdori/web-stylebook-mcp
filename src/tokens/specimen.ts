import type { CatalogRepository } from '../catalog/repository.js';
import { stableHashOf } from '../catalog/stable-hash.js';
import { text } from '../localization.js';
import { SERVER_VERSION } from '../server-info.js';
import type { Lang } from '../types.js';
import { mergeStylesheets } from '../typography/loading.js';
import { composeDesignTokens } from './compile.js';
import { lookVariables, moodOf, withMood } from './moods.js';
import { valuesOnly } from './visual.js';

/**
 * build_style_specimen: one self-contained HTML sheet that shows a style in one of its moods (type roles, colors,
 * controls and a surface) from the same CSS variables compose_design_tokens returns. The server never renders it: the
 * host opens it in its own browser, captures each planned viewport, and passes the captures back with the
 * specimenHash, so they can stand beside the built page as a reference for style-direction-is-visible. A style is a
 * look, so the sheet holds no page layout.
 */
export const SPECIMEN_SCHEMA = 'webstylebook.style-specimen.v1';
export const SPECIMEN_VIEWPORTS = [{ width: 390, height: 844 }, { width: 1440, height: 900 }] as const;
export const SPECIMEN_MAX_CAPTURES = 6;
/** The whole tool result stays under this: the sheet travels in both channels, the text for clients without structuredContent. */
export const SPECIMEN_BUDGET_BYTES = 24 * 1024;

export interface SpecimenCapture {
  specimenHash: string;
  width: number;
  height: number;
  artifactRef: string;
  /** document.fonts was ready when the host captured. */
  fontsReady: boolean;
  contentHash?: string;
}

export interface BuildStyleSpecimenInput {
  styleId: string;
  mood?: string;
  colorMode?: 'light' | 'dark';
  locale?: Lang;
  captures?: SpecimenCapture[];
}

type CaptureStatus = 'ok' | 'stale' | 'fonts-loading' | 'unplanned' | 'duplicate';

const ROLES = ['display', 'heading', 'subheading', 'body', 'small', 'label', 'caption', 'data'] as const;
const SWATCHES = ['canvas', 'surface', 'surface-raised', 'text', 'text-muted', 'border-strong', 'accent', 'action-primary', 'link', 'focus', 'positive', 'caution', 'critical'] as const;

const copy: Record<Lang, {
  sections: [string, string, string, string];
  samples: Record<(typeof ROLES)[number], string>;
  primary: string; secondary: string; disabled: string; link: string; field: string; placeholder: string; cardTitle: string; cardBody: string;
  steps: string[]; missing: (width: number) => string; refresh: string; cite: string;
  status: Record<CaptureStatus, string>;
}> = {
  en: {
    sections: ['Type', 'Color', 'Controls', 'Surface'],
    samples: {
      display: 'Quiet type, clear ideas', heading: 'A heading opens the section', subheading: 'A subheading carries the next level',
      body: 'Body text is where people read. At the size and leading the style sets, a whole paragraph should stay calm, even and easy to follow.',
      small: 'Small text for details and notes.', label: 'Label text', caption: 'A caption under a figure', data: '12,480 · 98.6% · 03:42',
    },
    primary: 'Primary action', secondary: 'Secondary', disabled: 'Disabled', link: 'A text link', field: 'Email', placeholder: 'name@example.com',
    cardTitle: 'A card on the surface', cardBody: 'Surfaces, borders, radius and shadow come from the same tokens as the page.',
    steps: [
      'Open the html in a browser (save it as a file or load it as a data: URL).',
      'At each planned viewport, wait for document.fonts.ready and take a full-page screenshot.',
      'Call build_style_specimen again with the same styleId and mood and pass each screenshot in captures with this specimenHash.',
    ],
    missing: (width) => `Capture the specimen at ${width}px.`,
    refresh: 'Some captures belong to another specimen: capture this html again.',
    cite: 'Put the page captures and these specimen captures side by side, and cite the specimen artifactRef in the expected field of the style-direction-is-visible screenshot evidence.',
    status: { ok: 'ok', stale: 'from another specimenHash', 'fonts-loading': 'fonts were still loading', unplanned: 'not a planned width', duplicate: 'a second capture at this width' },
  },
  ko: {
    sections: ['글자', '색', '컨트롤', '면'],
    samples: {
      display: '조용한 글자, 또렷한 생각', heading: '제목이 구역을 엽니다', subheading: '부제목이 다음 단계를 맡습니다',
      body: '본문은 사람이 실제로 읽는 곳입니다. 스타일이 정한 크기와 행간에서 한 문단을 끝까지 편하게 읽을 수 있어야 합니다.',
      small: '자세한 설명과 메모를 위한 작은 글자입니다.', label: '라벨 텍스트', caption: '그림 아래 캡션', data: '12,480 · 98.6% · 03:42',
    },
    primary: '주요 동작', secondary: '보조', disabled: '비활성', link: '텍스트 링크', field: '이메일', placeholder: 'name@example.com',
    cardTitle: '면 위의 카드', cardBody: '면, 테두리, 모서리, 그림자는 페이지와 같은 토큰에서 옵니다.',
    steps: [
      'html을 브라우저에서 여세요(파일로 저장하거나 data: URL로 불러옵니다).',
      '계획한 뷰포트마다 document.fonts.ready를 기다린 뒤 전체 페이지 스크린샷을 찍으세요.',
      '같은 styleId와 mood로 build_style_specimen을 다시 부르고, 스크린샷마다 이 specimenHash를 넣어 captures로 넘기세요.',
    ],
    missing: (width) => `${width}px에서 견본을 캡처하세요.`,
    refresh: '일부 캡처가 다른 견본의 것입니다. 이 html을 다시 캡처하세요.',
    cite: '페이지 캡처와 이 견본 캡처를 나란히 놓고, style-direction-is-visible 스크린샷 evidence의 expected에 견본의 artifactRef를 적으세요.',
    status: { ok: '정상', stale: '다른 specimenHash의 캡처', 'fonts-loading': '글꼴을 아직 불러오는 중이었음', unplanned: '계획에 없는 폭', duplicate: '같은 폭의 두 번째 캡처' },
  },
  ja: {
    sections: ['文字', '色', 'コントロール', '面'],
    samples: {
      display: '静かな文字、はっきりした考え', heading: '見出しが区切りをつくる', subheading: '小見出しが次の段を受け持つ',
      body: '本文は人が実際に読む場所です。スタイルが決めた大きさと行送りで、一段落を最後まで楽に読めるようにします。',
      small: '詳しい説明やメモのための小さな文字です。', label: 'ラベル', caption: '図の下のキャプション', data: '12,480 · 98.6% · 03:42',
    },
    primary: '主な操作', secondary: '補助', disabled: '無効', link: 'テキストリンク', field: 'メール', placeholder: 'name@example.com',
    cardTitle: '面の上のカード', cardBody: '面・枠線・角丸・影は、ページと同じトークンから来ます。',
    steps: [
      'html をブラウザで開いてください(ファイルに保存するか data: URL で読み込みます)。',
      '計画した各ビューポートで document.fonts.ready を待ってから、ページ全体のスクリーンショットを撮ってください。',
      '同じ styleId と mood で build_style_specimen をもう一度呼び、各スクリーンショットにこの specimenHash を付けて captures で渡してください。',
    ],
    missing: (width) => `${width}px で見本を撮影してください。`,
    refresh: '一部の撮影は別の見本のものです。この html を撮り直してください。',
    cite: 'ページの撮影とこの見本の撮影を並べ、style-direction-is-visible のスクリーンショット evidence の expected に見本の artifactRef を書いてください。',
    status: { ok: '正常', stale: '別の specimenHash の撮影', 'fonts-loading': 'フォントがまだ読み込み中だった', unplanned: '計画にない幅', duplicate: '同じ幅の二枚目' },
  },
};

const SPECIMEN_CSS = '*{box-sizing:border-box}body{margin:0;background:var(--color-canvas);color:var(--color-text);font-family:var(--font-body)}'
  + 'main{max-width:1120px;margin:0 auto;padding:48px 24px;display:grid;gap:56px}'
  + '.ws-spec-h{font:600 12px/1.2 var(--font-body);letter-spacing:.08em;text-transform:uppercase;color:var(--color-text-muted);margin:0 0 16px}'
  + '.ws-spec-row{display:grid;grid-template-columns:minmax(72px,96px) 1fr;gap:16px;align-items:baseline;padding:12px 0;border-top:var(--border-width) var(--border-style) var(--color-border)}'
  + '.ws-spec-row>*{margin:0}.ws-spec-row code,.ws-spec-swatch code{font:12px/1.4 var(--font-mono);color:var(--color-text-muted)}'
  + '.ws-spec-swatches{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:12px}'
  + '.ws-spec-swatch{border:var(--border-width) var(--border-style) var(--color-border);border-radius:var(--radius-md);overflow:hidden;background:var(--color-surface)}'
  + '.ws-spec-swatch i{display:block;height:56px}.ws-spec-swatch code{display:block;padding:8px}'
  + '.ws-spec-controls{display:flex;flex-wrap:wrap;gap:16px;align-items:end}'
  + '.ws-spec-btn{font:inherit;padding:10px 18px;border-radius:var(--radius-md);border:var(--border-width) var(--border-style) transparent;cursor:pointer}'
  + '.ws-spec-btn.primary{background:var(--color-action-primary);color:var(--color-action-primary-text)}'
  + '.ws-spec-btn.secondary{background:var(--color-action-secondary);color:var(--color-action-secondary-text);border-color:var(--color-border-strong)}'
  + '.ws-spec-btn:disabled{opacity:.5;cursor:not-allowed}'
  + '.ws-spec-btn:focus-visible,.ws-spec-input:focus-visible,a:focus-visible{outline:2px solid var(--color-focus);outline-offset:2px}'
  + '.ws-spec-field{display:grid;gap:6px;min-width:min(240px,100%)}'
  + '.ws-spec-input{font:inherit;padding:10px 12px;border-radius:var(--radius-sm);border:var(--border-width) var(--border-style) var(--color-border-strong);background:var(--color-surface-raised);color:var(--color-text)}'
  + '.ws-spec-card{background:var(--color-surface);border:var(--border-width) var(--border-style) var(--color-border);border-radius:var(--radius-lg);box-shadow:var(--shadow-md);padding:var(--density-gutter);max-width:520px}'
  + 'a{color:var(--color-link)}';

const escapeHtml = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Swatches read their variable inline, outside the stylesheet. */
const SWATCH_REFS = SWATCHES.map((name) => `var(--color-${name})`).join('');

/** Declarations of the type-role rules that only restate a property's initial value; nothing else in the sheet sets them. */
const INITIAL_VALUES = /(?<=[{;])(?:font-style:normal|text-transform:none|word-break:normal|overflow-wrap:normal|font-variant-numeric:normal|max-width:none);/g;

/**
 * The compose_design_tokens variables the sheet uses (its CSS and the swatches), without the comment and unused
 * aliases, and the look variables the tokens refer to, which compose_design_tokens leaves for the page to define.
 * Each type-role rule reads its own --type-* variables only, so their values go straight into the rule.
 */
function usedCss(rendered: string, look: ReadonlyArray<readonly [string, string]>): string {
  const css = rendered.replace(/\/\*[\s\S]*?\*\//g, '');
  const rootStart = css.indexOf(':root {');
  const rootEnd = css.indexOf('}', rootStart);
  const declarations = [...look, ...[...css.slice(rootStart + 7, rootEnd).matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1]!, m[2]!.trim()] as const)];
  const values = new Map(declarations);
  const rest = css.slice(rootEnd + 1).replace(/\s+/g, ' ').replace(/\s*([{};:,])\s*/g, '$1').trim()
    .replace(/var\((--type-[\w-]+)\)/g, (ref, name: string) => values.get(name) ?? ref)
    .replace(INITIAL_VALUES, '');
  let used = `${rest}${SPECIMEN_CSS}${SWATCH_REFS}`;
  let kept = new Set<string>();
  // A variable can reference another one: repeat until no new name is reached.
  for (let pass = 0; pass < 4; pass++) {
    kept = new Set(declarations.filter(([name]) => used.includes(`var(${name}`)).map(([name]) => name));
    const grown = `${rest}${SPECIMEN_CSS}${SWATCH_REFS}${declarations.filter(([name]) => kept.has(name)).map(([, value]) => value).join(';')}`;
    if (grown === used) break;
    used = grown;
  }
  return `:root{${declarations.filter(([name]) => kept.has(name)).map(([name, value]) => `${name}:${value}`).join(';')}}${rest}${SPECIMEN_CSS}`;
}

export function buildStyleSpecimen(input: BuildStyleSpecimenInput, repo: CatalogRepository) {
  const locale = input.locale ?? 'en';
  const say = copy[locale];
  const tokens = composeDesignTokens(withMood({ primaryStyleId: input.styleId, format: 'css-variables', locale, ...(input.mood ? { mood: input.mood } : {}), ...(input.colorMode ? { colorMode: input.colorMode } : {}) }, repo), repo, valuesOnly);
  const mood = moodOf({ primaryStyleId: input.styleId, mood: input.mood, colorMode: input.colorMode });
  const style = repo.getStyle(input.styleId)!;
  const styleName = text(style.name, locale);
  const rendered = String(tokens.rendered);
  const hexOf = (name: string) => new RegExp(`--color-${name}:\\s*([^;]+);`).exec(rendered)?.[1]?.trim() ?? '';
  // One mood is one color mode, so the contract is a single one; the fonts are the style's own either way.
  const contract = repo.getVisualContract(input.styleId);
  const fonts = contract.typography.fonts.filter((font) => font.source === 'external' && font.stylesheetUrl).map((font) => font.stylesheetUrl!);
  const links = mergeStylesheets(fonts).map((url) => `<link rel="stylesheet" href="${escapeHtml(url)}">`).join('');
  const title = `${styleName}${mood ? ` · ${mood.name}` : ''}`;
  const [typeTitle, colorTitle, controlTitle, surfaceTitle] = say.sections;
  const html = [
    `<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">`,
    `<title>${escapeHtml(title)}</title>${links}<style>${usedCss(rendered, lookVariables({ primaryStyleId: input.styleId, mood: mood?.id ?? input.mood }))}</style></head><body><main>`,
    `<header>${mood ? `<p class="ws-type-label">${escapeHtml(mood.name)}</p>` : ''}<h1 class="ws-type-display">${escapeHtml(styleName)}</h1></header>`,
    `<section><h2 class="ws-spec-h">${typeTitle}</h2>`,
    ...ROLES.map((role) => `<div class="ws-spec-row"><code>${role}</code><p class="ws-type-${role}">${escapeHtml(say.samples[role])}</p></div>`),
    `</section><section><h2 class="ws-spec-h">${colorTitle}</h2><div class="ws-spec-swatches">`,
    ...SWATCHES.map((name) => `<div class="ws-spec-swatch"><i style="background:var(--color-${name})"></i><code>${name} ${escapeHtml(hexOf(name))}</code></div>`),
    `</div></section><section><h2 class="ws-spec-h">${controlTitle}</h2><div class="ws-spec-controls">`,
    `<button class="ws-spec-btn primary" type="button">${escapeHtml(say.primary)}</button><button class="ws-spec-btn secondary" type="button">${escapeHtml(say.secondary)}</button>`,
    `<button class="ws-spec-btn primary" type="button" disabled>${escapeHtml(say.disabled)}</button><a href="#specimen">${escapeHtml(say.link)}</a>`,
    `<label class="ws-spec-field"><span class="ws-type-label">${escapeHtml(say.field)}</span><input class="ws-spec-input" type="email" placeholder="${escapeHtml(say.placeholder)}"></label>`,
    `</div></section><section><h2 class="ws-spec-h">${surfaceTitle}</h2><div class="ws-spec-card"><h3 class="ws-type-heading">${escapeHtml(say.cardTitle)}</h3>`,
    `<p class="ws-type-body">${escapeHtml(say.cardBody)}</p><button class="ws-spec-btn primary" type="button">${escapeHtml(say.primary)}</button></div></section>`,
    '</main></body></html>',
  ].join('');
  const specimenHash = stableHashOf(html);

  const planned = new Set<number>(SPECIMEN_VIEWPORTS.map((viewport) => viewport.width));
  const seen = new Set<number>();
  const ok: SpecimenCapture[] = [];
  const captures = (input.captures ?? []).map((capture) => {
    const status: CaptureStatus = capture.specimenHash !== specimenHash ? 'stale'
      : !planned.has(capture.width) ? 'unplanned'
        : seen.has(capture.width) ? 'duplicate'
          : !capture.fontsReady ? 'fonts-loading' : 'ok';
    if (status === 'ok') { seen.add(capture.width); ok.push(capture); }
    return { width: capture.width, height: capture.height, artifactRef: capture.artifactRef, status, note: say.status[status] };
  });
  const missing = SPECIMEN_VIEWPORTS.filter((viewport) => !seen.has(viewport.width));
  const stale = captures.some((capture) => capture.status === 'stale');
  const complete = !!input.captures?.length && !missing.length;
  return {
    identity: { schema: SPECIMEN_SCHEMA, specimenHash, producer: { name: 'web-stylebook-mcp build_style_specimen', version: SERVER_VERSION } },
    styleId: input.styleId, mood: mood ? { id: mood.id, name: mood.name } : null, colorMode: tokens.colorMode, locale,
    // The host already rendered this html when it sends current captures; it comes back only when it is needed.
    ...(!input.captures?.length || stale ? { html } : {}),
    capture: { viewports: SPECIMEN_VIEWPORTS, steps: say.steps },
    ...(input.captures?.length ? { captures, missing } : {}),
    ...(complete ? {
      reference: {
        styleId: input.styleId, mood: mood?.id ?? null, specimenHash,
        artifacts: ok.map((capture) => ({ width: capture.width, artifactRef: capture.artifactRef, ...(capture.contentHash ? { contentHash: capture.contentHash } : {}) })),
      },
    } : {}),
    next: complete ? [say.cite] : [...(stale ? [say.refresh] : []), ...(input.captures?.length ? missing.map((viewport) => say.missing(viewport.width)) : say.steps.slice(1, 3))],
  };
}

export type StyleSpecimenResult = ReturnType<typeof buildStyleSpecimen>;

/** The text fallback: the html itself when it is returned, then the capture plan or the capture statuses. */
export function renderStyleSpecimen(result: StyleSpecimenResult): string {
  const lines = [`# Style specimen: ${result.styleId}${result.mood ? ` · ${result.mood.id}` : ''} (${result.locale}) · ${result.identity.specimenHash}`];
  if (result.captures) for (const capture of result.captures) lines.push(`- ${capture.width}×${capture.height} ${capture.artifactRef}: ${capture.status}`);
  if (result.reference) lines.push(`reference: ${result.reference.artifacts.map((artifact) => `${artifact.width}px ${artifact.artifactRef}`).join(', ')}`);
  lines.push(`viewports: ${result.capture.viewports.map((viewport) => `${viewport.width}×${viewport.height}`).join(', ')}`, ...result.next.map((line) => `- ${line}`));
  if ('html' in result && result.html) lines.push('', '```html', result.html, '```');
  return lines.join('\n');
}
