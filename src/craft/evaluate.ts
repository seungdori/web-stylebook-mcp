import { stableHashOf } from '../catalog/stable-hash.js';
import { text } from '../localization.js';
import { SERVER_VERSION } from '../server-info.js';
import type { PageRole } from '../recommendation/page-roles.js';
import type { Lang } from '../types.js';
import { CRAFT_CHECKS, type CraftCheckId } from './checks.js';
import { CRAFT_LINE_BANDS, CRAFT_PROBE_URI, CRAFT_PROBE_VERSION, hueDistance } from './probe.js';

/** Where craftGuide is served; defined here so guide.ts can import the bands without a cycle. */
export const CRAFT_GUIDE_URI = 'webstylebook://craft/guide';
import type { CraftMeasurement, CraftTextStyle } from './types.js';

/**
 * audit_rendered_craft: judge craft probe measurements against the craft bands and shape the outcome as evidence and
 * results for the "craft" group of get_design_audit_plan. Deterministic and offline. The bands are authored starting
 * values, calibrated on 2026-11-27 (docs/research/craft-calibration.md); a PASS means a value sits inside its band.
 */
export const CRAFT_AUDIT_SCHEMA = 'webstylebook.craft-audit.v1';
/** The whole tool result (text and structuredContent) stays under this; scripts/benchmark-visual.mjs checks it. */
export const CRAFT_AUDIT_BUDGET_BYTES = 16 * 1024;
export const CRAFT_LIMITS = { measurements: 2, references: 3, referenceMeasurements: 2 } as const;

export const CRAFT_BANDS = {
  maxLatinFaces: 3,
  maxCjkFaces: 2,
  displayPx: 32,
  smallPx: 13,
  bodyTracking: [-0.03, 0.06] as const,
  smallTrackingMin: -0.02,
  capsTrackingMin: 0.03,
  displayTrackingMin: -0.09,
  cjkDisplayTracking: [-0.06, 0.01] as const,
  cjkBodyTrackingMin: -0.03,
  latinBodyLeading: [1.2, 2.0] as const,
  bodyLeadingMaxPx: 20,
  cjkBodyLeading: [1.45, 2.1] as const,
  latinDisplayLeadingMax: 1.35,
  cjkDisplayLeadingMax: 1.5,
  maxSizes: 12,
  maxSizeSteps: 8,
  nearDuplicateRatio: 1.1,
  nearDuplicateMinPx: 18,
  cjkLatinTrackingSlack: 0.03,
  minHeadingRatio: 2,
  wideViewport: 1024,
  narrowViewport: 480,
  scriptHeight: [1.08, 1.4] as const,
  scriptStem: [0.7, 1.35] as const,
  maxAccentHues: 1,
  maxChromaticArea: 0.25,
  spacingCoverage: 0.8,
  maxSpacingValues: 16,
  spacingGridPx: 2,
  minGridShare: 0.5,
  iconStrokeSpread: 1.5,
  maxIconSizes: 6,
  minIconStyleShare: 0.2,
  maxImageTreatments: 2,
  minFaceChars: 20,
  figureOffHues: 2,
  figureHueDistance: 25,
  minMeasuredChars: 120,
  headingLastShare: CRAFT_LINE_BANDS.headingLastShare,
  lastWordShare: CRAFT_LINE_BANDS.lastWordShare,
} as const;

/** Page roles whose opening carries a voice: a default system face and a weak main heading are flagged there. */
const VOICE_ROLES: readonly PageRole[] = ['marketing-landing', 'app-promo', 'product-detail', 'pricing', 'blog-article', 'portfolio', 'restaurant-local'];

/** Kinds of the faces the catalog and common platforms use, for the "two faces of the same kind" check. */
const KIND: Record<string, 'serif' | 'sans' | 'mono' | 'display' | 'rounded' | 'pixel'> = {};
const kinds: Record<string, string[]> = {
  serif: ['cormorant garamond', 'dm serif display', 'fraunces', 'libre baskerville', 'newsreader', 'noto serif jp', 'noto serif kr', 'playfair display', 'shippori mincho', 'literata', 'hedvig letters serif', 'bodoni moda', 'petrona', 'spectral', 'spectral sc', 'young serif', 'georgia', 'times', 'times new roman', 'nanum myeongjo', 'applemyungjo', 'source serif 4', 'merriweather', 'lora', 'eb garamond', 'instrument serif', 'crimson pro', 'pt serif', 'noto serif'],
  mono: ['azeret mono', 'courier prime', 'fira code', 'fragment mono', 'geist mono', 'ibm plex mono', 'jetbrains mono', 'martian mono', 'share tech mono', 'space mono', 'chivo mono', 'sometype mono', 'inconsolata', 'b612 mono', 'roboto mono', 'red hat mono', 'overpass mono', 'anonymous pro', 'menlo', 'monaco', 'consolas', 'courier new', 'sf mono', 'ui-monospace', 'monospace'],
  pixel: ['press start 2p', 'jersey 20', 'jersey 10', 'silkscreen', 'dotgothic16', 'vt323'],
  display: ['archivo black', 'black han sans', 'dela gothic one', 'do hyeon', 'oswald', 'sofia sans extra condensed', 'syncopate', 'syne', 'unbounded', 'funnel display', 'bowlby one', 'anton', 'big shoulders display', 'michroma', 'chakra petch', 'tektur', 'rajdhani', 'exo 2', 'bebas neue'],
  rounded: ['fredoka', 'nunito', 'varela round', 'baloo 2', 'jua'],
  sans: ['archivo', 'dm sans', 'familjen grotesk', 'geist', 'hanken grotesk', 'ibm plex sans kr', 'ibm plex sans', 'instrument sans', 'inter', 'manrope', 'noto sans jp', 'noto sans kr', 'noto sans', 'outfit', 'plus jakarta sans', 'poppins', 'sofia sans', 'sora', 'space grotesk', 'pretendard variable', 'pretendard', 'wanted sans variable', 'onest', 'funnel sans', 'public sans', 'chivo', 'hedvig letters sans', 'albert sans', 'karla', 'andika', 'b612', 'figtree', 'work sans', 'arimo', 'golos text', 'hind', 'geologica', 'lexend', 'readex pro', 'helvetica', 'helvetica neue', 'arial', 'segoe ui', 'roboto', 'apple sd gothic neo', 'malgun gothic', 'system-ui', '-apple-system', 'sans-serif', 'source sans 3'],
};
for (const [kind, families] of Object.entries(kinds)) for (const family of families) KIND[family] = kind as (typeof KIND)[string];
export const fontKind = (family: string) => KIND[family.trim().toLowerCase()];

type Verdict = 'PASS' | 'FIX_NOW' | 'RISK' | 'NOT_APPLICABLE' | 'NOT_VERIFIED';
export interface CraftCheckReport { checkId: CraftCheckId; verdict: Verdict; items: string[]; note?: string }

export interface CraftReferenceInput { name: string; url?: string; measurements: CraftMeasurement[] }
export interface AuditRenderedCraftInput {
  measurements: CraftMeasurement[];
  reference?: CraftReferenceInput[];
  locale?: Lang;
  pageRole?: PageRole;
}

export class CraftAuditError extends Error {}


const pct = (v: number) => `${Math.round(v * 100)}%`;
/** "text-wrap: balance" → "balance": findings name the missing value, the fix names the whole declaration. */
const valueOf = (declaration: string) => declaration.split(': ')[1] ?? declaration;
const em = (v: number) => `${v >= 0 ? '+' : ''}${v.toFixed(3)}em`;
const r2 = (v: number) => Math.round(v * 100) / 100;
const cjk = (script: string) => script === 'hangul' || script === 'kana' || script === 'han';
const textStyles = (m: CraftMeasurement) => m.styles.filter((s) => !s.mono);
/** Checks that read the page's text; a measurement with almost no text cannot answer them. */
const TEXT_CHECKS: readonly CraftCheckId[] = ['craft-type-faces', 'craft-type-synthesis', 'craft-type-script-match', 'craft-tracking', 'craft-leading', 'craft-size-scale', 'craft-line-breaks', 'craft-heading-last-line'];
const FONT_CHECKS: readonly CraftCheckId[] = ['craft-type-faces', 'craft-type-synthesis', 'craft-type-script-match', 'craft-tracking', 'craft-leading', 'craft-line-breaks', 'craft-heading-last-line'];

type LineKind = Exclude<CraftMeasurement['lines'][number]['kind'], 'heading-last'>;
interface Wording {
  found: (n: number) => string; count: (n: number) => string; loading: string; same: (target: string) => string; sameFix: (target: string) => string; clean: string; none: string; fontsLoading: string; manual: string;
  lowCoverage: (chars: number, hidden: number) => string; noSpacing: string;
  decorations: (list: string) => string; noDecorations: string; noReference: string; reference: (n: number) => string;
  widths: string; overflow: (px: number) => string; record: string; boundary: string; compacted: string;
  heading: string; fixes: string; next: string;
  role: Record<'heading' | 'body', string>;
  faces: (n: number, list: string) => string; cjkFaces: (n: number, list: string) => string; roleFaces: (role: string, list: string) => string; sameKind: (a: string, b: string, kind: string) => string;
  systemFace: (face: string) => string; synth: (face: string, what: string, loaded: string) => string;
  pair: (latin: string, cjkFace: string, what: string) => string; height: (v: number) => string; stem: (v: number) => string;
  below: (value: string, min: string) => string; outside: (value: string, lo: string, hi: string) => string; looserThanBody: (value: string, body: string) => string;
  tighterThanLatin: (value: string, latin: string, slack: number) => string; above: (value: string, max: string) => string; aboveBody: (value: string, body: string) => string;
  overlap: (sel: string, size: number, px: number) => string;
  sizes: (n: number, list: string) => string; steps: (n: number, list: string) => string; nearDup: (a: number, b: number, weight: number) => string;
  headingRatio: (sel: string, top: number, body: number, ratio: number, min: number) => string;
  line: Record<LineKind, string>;
  headingLast: (sel: string, text: string, share: string, oneWord: boolean, missing: string[]) => string; noWrappedHeading: string;
  hues: (n: number, list: string) => string; hue: (deg: number, area: string, text: string, where: string) => string; chromatic: (p: string) => string;
  spacingValues: (n: number, coverage: string, total: number, list: string) => string; gridShare: (p: string, grid: number) => string;
  iconStyles: (stroke: number, fill: number) => string; strokeWidths: (list: string) => string; iconSizes: (n: number, list: string) => string;
  treatments: (n: number, list: string) => string; figure: (sel: string, fonts: string, hues: string) => string;
}

const say: Record<Lang, Wording> = {
  en: {
    found: (n) => `${n} found: `, count: (n) => `${n} found.`, loading: 'fonts loading', same: (target) => `Same findings as ${target}.`, sameFix: (target) => `Same fix as ${target}.`, clean: 'Inside the bands.', none: 'Nothing on the page to measure.', fontsLoading: 'Fonts were still loading when the probe ran; measure again after document.fonts.ready.',
    manual: 'Needs your captures and judgement.',
    lowCoverage: (chars, hidden) => `The probe measured only ${chars} characters${hidden ? ` and found ${hidden} hidden (opacity under 0.05)` : ''}: scroll through the page so reveal-on-scroll content shows, wait for it to load, and measure again.`,
    noSpacing: 'The probe found no margins, paddings or gaps to measure.',
    decorations: (list) => `Candidates to hide and compare: ${list}.`, noDecorations: 'The probe found no aria-hidden, empty-alt or background-only element of 48px or more; check pseudo-elements and backgrounds yourself.',
    noReference: `No reference measured: run the probe (${CRAFT_PROBE_URI}) on two or three references at this viewport and pass them as reference.`,
    reference: (n) => `${n} values outside the reference range; decide each on a side-by-side board.`,
    widths: 'Measure at a phone width (390px) and a wide one (1440px) as well; line breaks change with width.',
    overflow: (px) => `page scrolls sideways by ${px}px`,
    record: 'Include "craft" in get_design_audit_plan includeGroups and submit these evidence and results to validate_design_audit_result under the same targetId.',
    boundary: 'A PASS means a measured value sits inside its band, not that the page is beautiful; side-by-side comparison and human judgement decide.',
    compacted: 'Findings were shortened to keep the result under 16 KiB; measure fewer pages per call for the full lists.',
    heading: 'Craft audit', fixes: 'Fixes', next: 'Next',
    role: { heading: 'heading', body: 'body' },
    faces: (n, list) => `${n} Latin faces: ${list}`, cjkFaces: (n, list) => `${n} CJK faces: ${list}`, roleFaces: (role, list) => `${role} text uses ${list}`, sameKind: (a, b, kind) => `${a} with ${b}: two ${kind} faces`,
    systemFace: (face) => `${face} is a default system face on a page that needs a voice`, synth: (face, what, loaded) => `${face} ${what} is synthesized (loaded: ${loaded})`,
    pair: (latin, c, what) => `${latin} with ${c}: ${what}`, height: (v) => `CJK height ${v}× the Latin cap height`, stem: (v) => `CJK stem ${v}× the Latin stem`,
    below: (v, min) => `${v}, under ${min}`, outside: (v, lo, hi) => `${v}, outside ${lo} to ${hi}`, looserThanBody: (v, body) => `${v}, looser than body ${body}`,
    tighterThanLatin: (v, latin, slack) => `${v}, tighter than the Latin heading ${latin} by more than ${slack}em`, above: (v, max) => `${v}, over ${max}`, aboveBody: (v, body) => `${v}, looser than body ${body}`,
    overlap: (sel, size, px) => `${sel} (${size}px): lines overlap by ${px}px`,
    sizes: (n, list) => `${n} sizes: ${list}px`, steps: (n, list) => `${n} size steps: ${list}px`, nearDup: (a, b, w) => `headings at ${a}px and ${b}px, weight ${w}`,
    headingRatio: (sel, top, body, ratio, min) => `${sel} ${top}px against body ${body}px is ${ratio}×, under ${min}×`,
    line: { 'mid-word': 'mid-word break', 'short-last': 'one word on a short last line' },
    headingLast: (sel, text, share, oneWord, missing) => `${sel}: last line "${text}", ${share} of the longest${oneWord ? ', one word' : ''}${missing.length ? `, no ${missing.map(valueOf).join('/')}` : ''}`,
    noWrappedHeading: 'No heading wraps at this viewport.',
    hues: (n, list) => `${n} accent hues: ${list}`, hue: (deg, area, text, where) => `${deg}° (${area} of the area, ${text} of the text, ${where})`, chromatic: (p) => `chromatic fills cover ${p} of the page`,
    spacingValues: (n, coverage, total, list) => `${n} values cover ${coverage} of ${total} uses: ${list}px`, gridShare: (p, grid) => `${p} of the uses on a ${grid}px grid`,
    iconStyles: (stroke, fill) => `${stroke} outlined and ${fill} filled icons`, strokeWidths: (list) => `stroke widths ${list}px`, iconSizes: (n, list) => `${n} icon sizes: ${list}px`,
    treatments: (n, list) => `${n} image treatments: ${list}`, figure: (sel, fonts, hues) => `${sel}: ${[fonts && `fonts ${fonts}`, hues && `hues ${hues}°`].filter(Boolean).join('; ')}`,
  },
  ko: {
    found: (n) => `${n}개: `, count: (n) => `${n}개를 찾았습니다.`, loading: '글꼴 로딩 중', same: (target) => `${target}와 같은 결과입니다.`, sameFix: (target) => `${target}와 같은 수정입니다.`, clean: '기준 범위 안에 있습니다.', none: '이 페이지에는 잴 대상이 없습니다.', fontsLoading: 'probe를 실행할 때 글꼴을 아직 불러오는 중이었습니다. document.fonts.ready 뒤에 다시 재세요.',
    manual: '직접 캡처하고 판단해야 합니다.',
    lowCoverage: (chars, hidden) => `probe가 글자를 ${chars}자만 쟀습니다${hidden ? `(숨은 글자 ${hidden}자, opacity 0.05 미만)` : ''}. 스크롤해서 나타나는 내용을 띄우고, 로딩을 기다린 뒤 다시 재세요.`,
    noSpacing: 'probe가 잴 margin·padding·gap을 찾지 못했습니다.',
    decorations: (list) => `숨기고 비교할 후보: ${list}.`, noDecorations: 'probe가 48px 이상의 aria-hidden, 빈 alt, 배경만 있는 요소를 찾지 못했습니다. 가상 요소와 배경은 직접 확인하세요.',
    noReference: `잰 참고 사이트가 없습니다. 같은 뷰포트에서 참고 사이트 두세 곳에 probe(${CRAFT_PROBE_URI})를 실행하고 reference로 넘기세요.`,
    reference: (n) => `참고 범위 밖의 값이 ${n}개입니다. 나란히 놓은 보드에서 하나씩 결정하세요.`,
    widths: '휴대폰 폭(390px)과 넓은 폭(1440px)에서도 재세요. 줄바꿈은 폭에 따라 바뀝니다.',
    overflow: (px) => `페이지가 가로로 ${px}px 스크롤됨`,
    record: 'get_design_audit_plan의 includeGroups에 "craft"를 넣고, 이 evidence와 results를 같은 targetId로 validate_design_audit_result에 제출하세요.',
    boundary: '측정값이 기준 범위 안에 있다는 뜻이지 페이지가 아름답다는 뜻이 아닙니다. 나란히 놓은 비교와 사람의 판단이 결정합니다.',
    compacted: '결과를 16 KiB 안에 두려고 결과 목록을 줄였습니다. 전체 목록이 필요하면 호출 한 번에 넘기는 페이지 수를 줄이세요.',
    heading: 'craft 점검', fixes: '수정법', next: '다음',
    role: { heading: '제목', body: '본문' },
    faces: (n, list) => `라틴 글꼴 ${n}개: ${list}`, cjkFaces: (n, list) => `한중일 글꼴 ${n}개: ${list}`, roleFaces: (role, list) => `${role} 글이 ${list}를 씀`, sameKind: (a, b, kind) => `${a}와 ${b}: 같은 갈래(${kind}) 글꼴 둘`,
    systemFace: (face) => `목소리가 필요한 페이지에서 ${face}는 기본 시스템 글꼴`, synth: (face, what, loaded) => `${face} ${what}을 흉내 내어 그림(불러온 굵기: ${loaded})`,
    pair: (latin, c, what) => `${latin}와 ${c}: ${what}`, height: (v) => `한중일 높이가 라틴 대문자 높이의 ${v}배`, stem: (v) => `한중일 세로획이 라틴 세로획의 ${v}배`,
    below: (v, min) => `${v}, ${min}보다 작음`, outside: (v, lo, hi) => `${v}, ${lo}~${hi} 밖`, looserThanBody: (v, body) => `${v}, 본문 ${body}보다 넓음`,
    tighterThanLatin: (v, latin, slack) => `${v}, 라틴 제목 ${latin}보다 ${slack}em 넘게 좁음`, above: (v, max) => `${v}, ${max}보다 큼`, aboveBody: (v, body) => `${v}, 본문 ${body}보다 넓음`,
    overlap: (sel, size, px) => `${sel} (${size}px): 줄이 ${px}px 겹침`,
    sizes: (n, list) => `글자 크기 ${n}가지: ${list}px`, steps: (n, list) => `크기 단계 ${n}개: ${list}px`, nearDup: (a, b, w) => `제목 ${a}px와 ${b}px, 굵기 ${w}`,
    headingRatio: (sel, top, body, ratio, min) => `${sel} ${top}px가 본문 ${body}px의 ${ratio}배, ${min}배보다 작음`,
    line: { 'mid-word': '어절 중간 끊김', 'short-last': '짧은 마지막 줄의 낱말 하나' },
    headingLast: (sel, text, share, oneWord, missing) => `${sel}: 마지막 줄 "${text}", 가장 긴 줄의 ${share}${oneWord ? ', 낱말 하나' : ''}${missing.length ? `, ${missing.map(valueOf).join('·')} 없음` : ''}`,
    noWrappedHeading: '이 뷰포트에서 여러 줄로 넘어가는 제목이 없습니다.',
    hues: (n, list) => `강조 색상 ${n}개: ${list}`, hue: (deg, area, text, where) => `${deg}°(면적 ${area}, 글자 ${text}, ${where})`, chromatic: (p) => `유채색 면이 페이지의 ${p}를 덮음`,
    spacingValues: (n, coverage, total, list) => `간격 값 ${n}개가 사용 ${total}회의 ${coverage}를 차지: ${list}px`, gridShare: (p, grid) => `사용의 ${p}만 ${grid}px 격자에 맞음`,
    iconStyles: (stroke, fill) => `선형 아이콘 ${stroke}개와 채움형 ${fill}개`, strokeWidths: (list) => `선 굵기 ${list}px`, iconSizes: (n, list) => `아이콘 크기 ${n}가지: ${list}px`,
    treatments: (n, list) => `이미지 처리 ${n}가지: ${list}`, figure: (sel, fonts, hues) => `${sel}: ${[fonts && `글꼴 ${fonts}`, hues && `색상 ${hues}°`].filter(Boolean).join('; ')}`,
  },
  ja: {
    found: (n) => `${n}件: `, count: (n) => `${n}件見つかりました。`, loading: 'フォント読み込み中', same: (target) => `${target} と同じ結果です。`, sameFix: (target) => `${target} と同じ直し方です。`, clean: '基準範囲内です。', none: 'このページには測る対象がありません。', fontsLoading: 'probe 実行時にフォントがまだ読み込み中でした。document.fonts.ready の後に測り直してください。',
    manual: '自分で撮影して判断する必要があります。',
    lowCoverage: (chars, hidden) => `probe が測った文字は ${chars} 字だけです${hidden ? `(隠れた文字 ${hidden} 字、opacity 0.05 未満)` : ''}。スクロールで現れる内容を表示させ、読み込みを待ってから測り直してください。`,
    noSpacing: 'probe は測る margin・padding・gap を見つけませんでした。',
    decorations: (list) => `隠して比べる候補: ${list}。`, noDecorations: 'probe は 48px 以上の aria-hidden、空の alt、背景だけの要素を見つけませんでした。疑似要素と背景は自分で確認してください。',
    noReference: `測った参考サイトがありません。同じビューポートで参考サイト二、三件に probe(${CRAFT_PROBE_URI})を実行し、reference として渡してください。`,
    reference: (n) => `参考範囲外の値が${n}件あります。並べたボードで一つずつ判断してください。`,
    widths: 'スマートフォン幅(390px)と広い幅(1440px)でも測ってください。改行は幅で変わります。',
    overflow: (px) => `ページが横に${px}pxスクロールする`,
    record: 'get_design_audit_plan の includeGroups に "craft" を含め、これらの evidence と results を同じ targetId で validate_design_audit_result に提出してください。',
    boundary: '測定値が基準範囲内にあるという意味で、ページが美しいという意味ではありません。並べた比較と人の判断が決めます。',
    compacted: '結果を 16 KiB 以内に保つため一覧を短くしました。全体の一覧が必要なら、1 回の呼び出しで渡すページを減らしてください。',
    heading: 'craft 監査', fixes: '修正方法', next: '次',
    role: { heading: '見出し', body: '本文' },
    faces: (n, list) => `欧文書体${n}個: ${list}`, cjkFaces: (n, list) => `中日韓の書体${n}個: ${list}`, roleFaces: (role, list) => `${role}の文字が${list}を使う`, sameKind: (a, b, kind) => `${a}と${b}: 同じ系統(${kind})の書体二つ`,
    systemFace: (face) => `声が必要なページで ${face} は既定のシステムフォント`, synth: (face, what, loaded) => `${face} ${what} が合成されている(読込済み: ${loaded})`,
    pair: (latin, c, what) => `${latin}と${c}: ${what}`, height: (v) => `中日韓の高さが欧文キャップハイトの${v}倍`, stem: (v) => `中日韓の縦画が欧文の縦画の${v}倍`,
    below: (v, min) => `${v}、${min}未満`, outside: (v, lo, hi) => `${v}、${lo}〜${hi}の外`, looserThanBody: (v, body) => `${v}、本文 ${body} より広い`,
    tighterThanLatin: (v, latin, slack) => `${v}、欧文の見出し ${latin} より ${slack}em を超えて狭い`, above: (v, max) => `${v}、${max}を超える`, aboveBody: (v, body) => `${v}、本文 ${body} より広い`,
    overlap: (sel, size, px) => `${sel} (${size}px): 行が ${px}px 重なる`,
    sizes: (n, list) => `文字サイズ${n}種類: ${list}px`, steps: (n, list) => `サイズ段階${n}個: ${list}px`, nearDup: (a, b, w) => `見出し ${a}px と ${b}px、太さ ${w}`,
    headingRatio: (sel, top, body, ratio, min) => `${sel} ${top}px は本文 ${body}px の${ratio}倍で、${min}倍未満`,
    line: { 'mid-word': '語節の途中で改行', 'short-last': '短い最終行に語が一つ' },
    headingLast: (sel, text, share, oneWord, missing) => `${sel}: 最終行「${text}」、最長行の${share}${oneWord ? '、語一つ' : ''}${missing.length ? `、${missing.map(valueOf).join('・')} なし` : ''}`,
    noWrappedHeading: 'このビューポートで複数行に折り返す見出しはありません。',
    hues: (n, list) => `強調色${n}個: ${list}`, hue: (deg, area, text, where) => `${deg}°(面積 ${area}、文字 ${text}、${where})`, chromatic: (p) => `有彩色の面がページの${p}を覆う`,
    spacingValues: (n, coverage, total, list) => `余白の値${n}個が使用${total}回の${coverage}を占める: ${list}px`, gridShare: (p, grid) => `使用の${p}だけが ${grid}px グリッドに合う`,
    iconStyles: (stroke, fill) => `線のアイコン${stroke}個と塗りのアイコン${fill}個`, strokeWidths: (list) => `線の太さ ${list}px`, iconSizes: (n, list) => `アイコンの大きさ${n}種類: ${list}px`,
    treatments: (n, list) => `画像の処理${n}種類: ${list}`, figure: (sel, fonts, hues) => `${sel}: ${[fonts && `書体 ${fonts}`, hues && `色相 ${hues}°`].filter(Boolean).join('; ')}`,
  },
};

/** Distinct values in first-seen order. */
const distinct = <T>(values: T[]) => [...new Set(values)];

function headingStyles(m: CraftMeasurement) {
  return textStyles(m).filter((s) => s.role === 'heading').sort((a, b) => b.size - a.size);
}

/** The body style: body role with the most characters, else the most characters between 13 and 24px. */
function bodyStyle(m: CraftMeasurement, script?: (s: CraftTextStyle) => boolean): CraftTextStyle | undefined {
  const pool = textStyles(m).filter((s) => s.size <= 24 && (!script || script(s)));
  return pool.filter((s) => s.role === 'body').sort((a, b) => b.chars - a.chars)[0]
    ?? pool.filter((s) => s.size >= 13 && s.size <= 24).sort((a, b) => b.chars - a.chars)[0];
}

/** One name per family: optical-size, width-axis and format suffixes (SF Pro Text/Display, Inter Variable) are one face. */
export function familyName(family: string): string {
  return family.trim().toLowerCase().replace(/[-_]/g, ' ').replace(/(\s+(text|display|variable|var|vf|otf|ttf|web|webfont))+$/g, '').trim();
}

function checkFaces(m: CraftMeasurement, t: Wording, pageRole: PageRole | undefined): CraftCheckReport {
  const items: string[] = [];
  const counted = (list: CraftMeasurement['faces']) => distinct(list.filter((f) => f.chars >= CRAFT_BANDS.minFaceChars).map((f) => familyName(f.face)));
  const latin = counted(m.faces.filter((f) => f.script === 'latin' && fontKind(f.face) !== 'mono' && !/mono/i.test(f.face)));
  if (latin.length > CRAFT_BANDS.maxLatinFaces) items.push(t.faces(latin.length, latin.join(', ')));
  const cjkFaces = counted(m.faces.filter((f) => f.script !== 'latin'));
  if (cjkFaces.length > CRAFT_BANDS.maxCjkFaces) items.push(t.cjkFaces(cjkFaces.length, cjkFaces.join(', ')));
  for (const role of ['heading', 'body'] as const) {
    const families = distinct(textStyles(m).filter((s) => s.role === role && s.chars >= CRAFT_BANDS.minFaceChars).map((s) => familyName(s.family)));
    if (families.length > 1) items.push(t.roleFaces(t.role[role], families.join(', ')));
  }
  const display = headingStyles(m)[0]?.family;
  const body = bodyStyle(m)?.family;
  if (display && body && familyName(display) !== familyName(body)) {
    const a = fontKind(display), b = fontKind(body);
    if (a && a === b && (a === 'sans' || a === 'serif')) items.push(t.sameKind(display, body, a));
  }
  if (pageRole && VOICE_ROLES.includes(pageRole)) {
    for (const face of m.faces) {
      if (face.defaultFace && face.roles.some((role) => role === 'heading' || role === 'body') && face.chars >= CRAFT_BANDS.minFaceChars) items.push(t.systemFace(face.face));
    }
  }
  return { checkId: 'craft-type-faces', verdict: items.length ? 'RISK' : 'PASS', items };
}

function checkSynthesis(m: CraftMeasurement, t: Wording): CraftCheckReport {
  const synthesized = m.faces.filter((f) => f.synthesized.length);
  if (!synthesized.length) return { checkId: 'craft-type-synthesis', verdict: m.faces.some((f) => f.available) ? 'PASS' : 'NOT_APPLICABLE', items: [] };
  const items = synthesized.map((f) => t.synth(f.face, f.synthesized.join(', '), (f.available ?? []).join('/') || '-'));
  return { checkId: 'craft-type-synthesis', verdict: synthesized.some((f) => f.script !== 'latin') ? 'FIX_NOW' : 'RISK', items };
}

function checkScriptMatch(m: CraftMeasurement, t: Wording): CraftCheckReport {
  if (!m.scriptPairs.length) return { checkId: 'craft-type-script-match', verdict: 'NOT_APPLICABLE', items: [] };
  const items: string[] = [];
  const seen = new Set<string>();
  for (const pair of m.scriptPairs) {
    const key = `${pair.latin}|${pair.cjk}|${pair.weight}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const [hl, hh] = CRAFT_BANDS.scriptHeight, [sl, sh] = CRAFT_BANDS.scriptStem;
    if (pair.heightRatio < hl || pair.heightRatio > hh) items.push(t.pair(pair.latin, pair.cjk, t.height(pair.heightRatio)));
    if (pair.stemRatio !== null && (pair.stemRatio < sl || pair.stemRatio > sh)) items.push(t.pair(pair.latin, pair.cjk, t.stem(pair.stemRatio)));
  }
  return { checkId: 'craft-type-script-match', verdict: items.length ? 'RISK' : 'PASS', items };
}

const styleLabel = (s: CraftTextStyle) => `${s.sample} (${s.size}px ${s.weight}${s.caps ? ' caps' : ''}${cjk(s.script) ? ` ${s.script}` : ''})`;

function checkTracking(m: CraftMeasurement, t: Wording): CraftCheckReport {
  const items: string[] = [];
  const styles = textStyles(m).filter((s) => s.chars >= 3);
  const latinBody = bodyStyle(m, (s) => s.script === 'latin' || s.script === 'mixed');
  for (const s of styles) {
    const flag = (why: string) => items.push(`${styleLabel(s)}: ${why}`);
    // All caps need open tracking below display size; at display size open caps are an authored choice.
    if (s.caps) { if (s.size < CRAFT_BANDS.displayPx && s.ls < CRAFT_BANDS.capsTrackingMin) flag(t.below(em(s.ls), em(CRAFT_BANDS.capsTrackingMin))); continue; }
    if (cjk(s.script)) {
      if (s.size >= CRAFT_BANDS.displayPx) {
        const [lo, hi] = CRAFT_BANDS.cjkDisplayTracking;
        if (s.ls < lo || s.ls > hi) flag(t.outside(em(s.ls), em(lo), em(hi)));
        // Only a Latin heading of about the same size says how much this one may tighten.
        const latinDisplay = styles.find((x) => x.script === 'latin' && !x.caps && x.size >= CRAFT_BANDS.displayPx && x.ls < 0 && Math.abs(x.size - s.size) <= s.size * 0.25);
        if (latinDisplay && s.ls < latinDisplay.ls - CRAFT_BANDS.cjkLatinTrackingSlack) flag(t.tighterThanLatin(em(s.ls), em(latinDisplay.ls), CRAFT_BANDS.cjkLatinTrackingSlack));
      } else if (s.role === 'body' && s.ls < CRAFT_BANDS.cjkBodyTrackingMin) flag(t.below(em(s.ls), em(CRAFT_BANDS.cjkBodyTrackingMin)));
      continue;
    }
    if (s.size >= CRAFT_BANDS.displayPx) {
      // Display type may sit at zero beside slightly tightened body text, but never looser than both.
      const ref = Math.max(latinBody ? latinBody.ls : 0, 0);
      if (s.ls > ref + 0.005) flag(t.looserThanBody(em(s.ls), em(ref)));
      else if (s.ls < CRAFT_BANDS.displayTrackingMin) flag(t.below(em(s.ls), em(CRAFT_BANDS.displayTrackingMin)));
    } else if (s.size < CRAFT_BANDS.smallPx) {
      if (s.ls < CRAFT_BANDS.smallTrackingMin) flag(t.below(em(s.ls), em(CRAFT_BANDS.smallTrackingMin)));
    } else if (s.role === 'body') {
      const [lo, hi] = CRAFT_BANDS.bodyTracking;
      if (s.ls < lo || s.ls > hi) flag(t.outside(em(s.ls), em(lo), em(hi)));
    }
  }
  return { checkId: 'craft-tracking', verdict: items.length ? 'RISK' : 'PASS', items };
}

function checkLeading(m: CraftMeasurement, t: Wording): CraftCheckReport {
  const items: string[] = m.collisions.map((c) => t.overlap(c.sel, c.size, c.overlap));
  const fixNow = items.length > 0;
  for (const s of textStyles(m).filter((x) => x.lh !== null)) {
    const lh = s.lh!;
    if (s.role === 'body' && s.multiLine > 0 && s.size <= CRAFT_BANDS.bodyLeadingMaxPx) {
      const [lo, hi] = cjk(s.script) ? CRAFT_BANDS.cjkBodyLeading : CRAFT_BANDS.latinBodyLeading;
      if (lh < lo || lh > hi) items.push(`${styleLabel(s)}: ${t.outside(String(r2(lh)), String(lo), String(hi))}`);
    }
    if (s.size >= CRAFT_BANDS.displayPx && s.multiLine > 0 && !s.caps) {
      const max = cjk(s.script) ? CRAFT_BANDS.cjkDisplayLeadingMax : CRAFT_BANDS.latinDisplayLeadingMax;
      const body = bodyStyle(m, (x) => cjk(x.script) === cjk(s.script) && x.lh !== null);
      if (lh > max) items.push(`${styleLabel(s)}: ${t.above(String(r2(lh)), String(max))}`);
      else if (body?.lh && lh > body.lh) items.push(`${styleLabel(s)}: ${t.aboveBody(String(r2(lh)), String(r2(body.lh)))}`);
    }
  }
  return { checkId: 'craft-leading', verdict: fixNow ? 'FIX_NOW' : items.length ? 'RISK' : 'PASS', items };
}

/** Sizes grouped into steps: a size within 10% of the previous one joins its step. */
export function sizeSteps(sizes: number[]): number[][] {
  const steps: number[][] = [];
  for (const size of [...sizes].sort((a, b) => a - b)) {
    const last = steps[steps.length - 1];
    if (last && size / last[last.length - 1]! < CRAFT_BANDS.nearDuplicateRatio) last.push(size); else steps.push([size]);
  }
  return steps;
}

function checkSizeScale(m: CraftMeasurement, t: Wording, pageRole: PageRole | undefined): CraftCheckReport {
  const items: string[] = [];
  const styles = textStyles(m).filter((s) => s.chars >= 3);
  const sizes = distinct(styles.map((s) => s.size)).sort((a, b) => a - b);
  if (sizes.length > CRAFT_BANDS.maxSizes) items.push(t.sizes(sizes.length, sizes.join(', ')));
  const steps = sizeSteps(sizes);
  if (steps.length > CRAFT_BANDS.maxSizeSteps) items.push(t.steps(steps.length, steps.map((step) => step.join('/')).join(', ')));
  const headings = distinct(styles.filter((s) => s.role === 'heading').map((s) => `${s.size}|${s.weight}`)).map((k) => k.split('|').map(Number) as [number, number]).sort((a, b) => a[0] - b[0]);
  for (let i = 0; i < headings.length; i++) for (let j = i + 1; j < headings.length; j++) {
    const [a, wa] = headings[i]!, [b, wb] = headings[j]!;
    if (wa === wb && a >= CRAFT_BANDS.nearDuplicateMinPx && b / a < CRAFT_BANDS.nearDuplicateRatio) items.push(t.nearDup(a, b, wa));
  }
  const top = headingStyles(m)[0];
  const body = bodyStyle(m);
  if (pageRole && VOICE_ROLES.includes(pageRole) && m.viewport.width >= CRAFT_BANDS.wideViewport && top && body && top.size / body.size < CRAFT_BANDS.minHeadingRatio) {
    items.push(t.headingRatio(top.sample, top.size, body.size, r2(top.size / body.size), CRAFT_BANDS.minHeadingRatio));
  }
  return { checkId: 'craft-size-scale', verdict: items.length ? 'RISK' : 'PASS', items };
}

function checkLineBreaks(m: CraftMeasurement, t: Wording): CraftCheckReport {
  const items: string[] = [];
  let fixNow = false;
  if (m.page.overflowX > 1) { items.push(t.overflow(m.page.overflowX)); fixNow = true; }
  for (const line of m.lines) {
    if (line.kind === 'heading-last') continue;
    if (line.kind === 'mid-word') fixNow = true;
    items.push(`${t.line[line.kind]} ${line.sel}: "${line.text}"`);
  }
  return { checkId: 'craft-line-breaks', verdict: fixNow ? 'FIX_NOW' : items.length ? 'RISK' : 'PASS', items };
}

/** Headings that wrap onto a last line under headingLastShare of the longest line, or onto one word under lastWordShare. */
function checkHeadingLastLine(m: CraftMeasurement, t: Wording): CraftCheckReport {
  const items = m.lines
    .filter((line) => line.kind === 'heading-last' && typeof line.share === 'number'
      && (line.share < CRAFT_BANDS.headingLastShare || (line.words === 1 && line.share < CRAFT_BANDS.lastWordShare)))
    .map((line) => t.headingLast(line.sel, line.text, pct(line.share!), line.words === 1, line.missing ?? []));
  const wrapped = m.styles.some((s) => s.role === 'heading' && s.multiLine > 0);
  return { checkId: 'craft-heading-last-line', verdict: items.length ? 'RISK' : 'PASS', items, ...(wrapped || items.length ? {} : { note: t.noWrappedHeading }) };
}

/** Hue groups other than status colors; the probe already drops hues below 0.1% of the area and 0.5% of the text. */
function accents(m: CraftMeasurement) {
  return m.color.hues.filter((h) => !h.status);
}

function checkColor(m: CraftMeasurement, t: Wording): CraftCheckReport {
  const items: string[] = [];
  const list = accents(m);
  if (list.length > CRAFT_BANDS.maxAccentHues) items.push(t.hues(list.length, list.map((h) => t.hue(h.hue, pct(h.area), pct(h.text), h.where[0] ?? '')).join('; ')));
  const area = list.reduce((sum, h) => sum + h.area, 0);
  if (area > CRAFT_BANDS.maxChromaticArea) items.push(t.chromatic(pct(area)));
  return { checkId: 'craft-color-restraint', verdict: items.length ? 'RISK' : 'PASS', items };
}

/** Distinct spacing values that cover `coverage` of all uses, and the share of uses on the spacing grid. */
export function spacingStats(spacing: Array<[number, number]>, coverage: number = CRAFT_BANDS.spacingCoverage, grid: number = CRAFT_BANDS.spacingGridPx) {
  const total = spacing.reduce((sum, [, n]) => sum + n, 0);
  let covered = 0, values = 0;
  for (const [, n] of [...spacing].sort((a, b) => b[1] - a[1])) { if (covered >= coverage * total) break; covered += n; values++; }
  const onGrid = spacing.filter(([px]) => Math.abs(px / grid - Math.round(px / grid)) * grid <= 0.5).reduce((sum, [, n]) => sum + n, 0);
  return { total, values, gridShare: total ? onGrid / total : 1 };
}

function checkSpacing(m: CraftMeasurement, t: Wording): CraftCheckReport {
  const stats = spacingStats(m.spacing);
  // The check always applies, so an empty measurement is unanswered rather than not applicable.
  if (!stats.total) return { checkId: 'craft-spacing-scale', verdict: 'NOT_VERIFIED', items: [], note: t.noSpacing };
  const items: string[] = [];
  if (stats.values > CRAFT_BANDS.maxSpacingValues) items.push(t.spacingValues(stats.values, pct(CRAFT_BANDS.spacingCoverage), stats.total, m.spacing.slice(0, 12).map(([px]) => px).join(', ')));
  if (stats.gridShare < CRAFT_BANDS.minGridShare) items.push(t.gridShare(pct(stats.gridShare), CRAFT_BANDS.spacingGridPx));
  return { checkId: 'craft-spacing-scale', verdict: items.length ? 'RISK' : 'PASS', items };
}

function checkIcons(m: CraftMeasurement, t: Wording): CraftCheckReport {
  const total = m.icons.reduce((sum, g) => sum + g.count, 0);
  if (total < 2) return { checkId: 'craft-icon-consistency', verdict: 'NOT_APPLICABLE', items: [] };
  const items: string[] = [];
  const stroke = m.icons.filter((g) => g.mode === 'stroke').reduce((s, g) => s + g.count, 0);
  const fill = m.icons.filter((g) => g.mode === 'fill').reduce((s, g) => s + g.count, 0);
  if (stroke >= 2 && fill >= 2 && Math.min(stroke, fill) / (stroke + fill) >= CRAFT_BANDS.minIconStyleShare) items.push(t.iconStyles(stroke, fill));
  const widths = m.icons.filter((g) => g.stroke !== null).map((g) => g.stroke!);
  if (widths.length && Math.max(...widths) / Math.min(...widths) > CRAFT_BANDS.iconStrokeSpread) items.push(t.strokeWidths(distinct(widths).sort((a, b) => a - b).join(', ')));
  const sizes = distinct(m.icons.map((g) => g.size));
  if (sizes.length > CRAFT_BANDS.maxIconSizes) items.push(t.iconSizes(sizes.length, sizes.sort((a, b) => a - b).join(', ')));
  return { checkId: 'craft-icon-consistency', verdict: items.length ? 'RISK' : 'PASS', items };
}

function checkImages(m: CraftMeasurement, t: Wording): CraftCheckReport {
  const total = m.images.reduce((sum, g) => sum + g.count, 0);
  if (total < 2) return { checkId: 'craft-image-treatment', verdict: 'NOT_APPLICABLE', items: [] };
  // Treatments shared by two or more images are the page's rules; one-offs only count when no rule covers half the images.
  const rules = m.images.filter((g) => g.count >= 2);
  const dominant = Math.max(...m.images.map((g) => g.count));
  const items = rules.length > CRAFT_BANDS.maxImageTreatments || (total >= 4 && dominant < total / 2)
    ? [t.treatments(m.images.length, m.images.map((g) => `${g.treatment} ×${g.count}`).join('; '))] : [];
  return { checkId: 'craft-image-treatment', verdict: items.length ? 'RISK' : 'PASS', items };
}

function checkFigures(m: CraftMeasurement, t: Wording): CraftCheckReport {
  if (!m.figures.length) return { checkId: 'craft-figure-match', verdict: 'NOT_APPLICABLE', items: [] };
  const pageFaces = new Set([...m.faces.map((f) => f.face.toLowerCase()), ...m.styles.map((s) => s.family.toLowerCase())]);
  const pageHues = m.color.hues.map((h) => h.hue);
  const items: string[] = [];
  for (const figure of m.figures) {
    const fonts = figure.fonts.filter((f) => f && !pageFaces.has(f.toLowerCase()));
    const hues = figure.hues.filter((h) => !pageHues.some((p) => hueDistance(p, h) <= CRAFT_BANDS.figureHueDistance));
    if (fonts.length || hues.length >= CRAFT_BANDS.figureOffHues) items.push(t.figure(figure.sel, fonts.join(', '), hues.length >= CRAFT_BANDS.figureOffHues ? hues.join(', ') : ''));
  }
  return { checkId: 'craft-figure-match', verdict: items.length ? 'RISK' : 'PASS', items };
}

/** Comparable values of one measurement, for the reference comparison. */
export function craftMetrics(m: CraftMeasurement) {
  const top = headingStyles(m)[0];
  const body = bodyStyle(m);
  const list = accents(m);
  return {
    largestHeadingPx: top?.size ?? null,
    bodyPx: body?.size ?? null,
    headingToBody: top && body ? r2(top.size / body.size) : null,
    headingTrackingEm: top ? top.ls : null,
    headingLeading: top?.lh ?? null,
    bodyLeading: body?.lh ?? null,
    textSizes: distinct(textStyles(m).filter((s) => s.chars >= 3).map((s) => s.size)).length,
    accentHues: list.length,
    accentArea: r2(list.reduce((sum, h) => sum + h.area, 0)),
    spacingValues: spacingStats(m.spacing).values,
    sideInsetPx: m.page.inset,
  };
}
type MetricName = keyof ReturnType<typeof craftMetrics>;
const TOLERANCE: Record<MetricName, (min: number, max: number) => [number, number]> = {
  largestHeadingPx: (a, b) => [a * 0.85, b * 1.15], bodyPx: (a, b) => [a - 1, b + 1], headingToBody: (a, b) => [a * 0.85, b * 1.15],
  headingTrackingEm: (a, b) => [a - 0.01, b + 0.01], headingLeading: (a, b) => [a - 0.08, b + 0.08], bodyLeading: (a, b) => [a - 0.08, b + 0.08],
  textSizes: (a, b) => [a - 1, b + 1], accentHues: (a, b) => [a, b], accentArea: (a, b) => [a - 0.03, b + 0.03], spacingValues: (a, b) => [a - 2, b + 2],
  sideInsetPx: (a, b) => [a * 0.75, b * 1.25],
};

export function compareWithReferences(m: CraftMeasurement, references: CraftReferenceInput[]) {
  const pick = (list: CraftMeasurement[]) => [...list].sort((a, b) => Math.abs(a.viewport.width - m.viewport.width) - Math.abs(b.viewport.width - m.viewport.width))[0];
  const used = references.map((ref) => ({ name: ref.name, m: pick(ref.measurements) })).filter((r): r is { name: string; m: CraftMeasurement } => !!r.m && Math.abs(r.m.viewport.width - m.viewport.width) <= m.viewport.width * 0.15);
  if (!used.length) return null;
  const page = craftMetrics(m);
  const scriptOf = (x: CraftMeasurement) => (cjk(bodyStyle(x)?.script ?? 'latin') ? 'cjk' : 'latin');
  const pageScript = scriptOf(m);
  const refs = used.map((r) => ({ name: r.name, values: craftMetrics(r.m), script: scriptOf(r.m) }));
  const scriptBound: MetricName[] = ['headingTrackingEm', 'headingLeading', 'bodyLeading'];
  const rows = (Object.keys(page) as MetricName[]).map((metric) => {
    const values = refs.filter((r) => !scriptBound.includes(metric) || r.script === pageScript).map((r) => r.values[metric]).filter((v): v is number => typeof v === 'number');
    const value = page[metric];
    if (!values.length || typeof value !== 'number') return { metric, page: value, references: values, outside: false };
    const [lo, hi] = TOLERANCE[metric](Math.min(...values), Math.max(...values));
    return { metric, page: value, references: values, outside: value < lo - 1e-9 || value > hi + 1e-9 };
  });
  return { references: used.map((r) => `${r.name} @${r.m.viewport.width}`), rows };
}

/** How much of each finding list the result carries; the first level that fits the budget wins. */
const DETAIL = [{ items: 3, chars: 100 }, { items: 2, chars: 80 }, { items: 1, chars: 70 }, { items: 0, chars: 0 }] as const;
/** Bytes kept free for the MCP envelope around structuredContent and text, and the 5% headroom the budgets keep. */
const ENVELOPE_BYTES = 200;
const TARGET_BYTES = Math.floor(CRAFT_AUDIT_BUDGET_BYTES * 0.95);
/** A longer targetId is repeated in every result and evidence id; past this length ids and pointers use a short form. */
const SHORT_TARGET_ID = 32;
/** How a later target refers to an earlier one: its targetId, or for a long id its viewport, with its position when two targets share one. */
/** How a later result names an earlier target: its id when short, else its viewport size (with its position when two share it). */
export function pointerTo(targets: ReadonlyArray<{ targetId: string; viewport: { width: number; height: number } }>, index: number): string {
  const { targetId, viewport } = targets[index]!;
  if (targetId.length <= SHORT_TARGET_ID) return targetId;
  const size = `${viewport.width}×${viewport.height}`;
  return targets.filter((x) => x.viewport.width === viewport.width && x.viewport.height === viewport.height).length > 1 ? `${size} #${index + 1}` : size;
}
/** Echoed host text (probe limits, reference names) per detail level: how many entries and how many characters. */
const ECHO = [{ items: 10, chars: 200 }, { items: 3, chars: 100 }, { items: 2, chars: 60 }, { items: 1, chars: 40 }] as const;
const clipTo = (v: string, chars: number) => (v.length > chars ? `${v.slice(0, Math.max(chars - 1, 0))}…` : v);

export function auditRenderedCraft(input: AuditRenderedCraftInput) {
  for (const level of DETAIL.keys()) {
    const result = buildCraftAudit(input, level);
    const bytes = Buffer.byteLength(JSON.stringify(result)) + Buffer.byteLength(renderCraftAudit(result)) + ENVELOPE_BYTES;
    if (bytes <= TARGET_BYTES || level === DETAIL.length - 1) return result;
  }
  throw new CraftAuditError('unreachable');
}

function buildCraftAudit(input: AuditRenderedCraftInput, level: number) {
  const locale = input.locale ?? 'en';
  const t = say[locale];
  const detail = DETAIL[level]!;
  const clip = (v: string) => (v.length > detail.chars ? `${v.slice(0, Math.max(detail.chars - 1, 0))}…` : v);
  if (!input.measurements?.length) throw new CraftAuditError(`measurements is empty: run the probe from ${CRAFT_PROBE_URI} in the rendered page and pass what it returns`);
  if (input.measurements.length > CRAFT_LIMITS.measurements) throw new CraftAuditError(`at most ${CRAFT_LIMITS.measurements} measurements per call`);
  const targetIds = input.measurements.map((m, i) => m.targetId ?? `viewport-${m.viewport.width}${input.measurements.filter((x) => x.viewport.width === m.viewport.width).length > 1 ? `-${i + 1}` : ''}`);
  if (new Set(targetIds).size !== targetIds.length) throw new CraftAuditError('targetId values must be unique');
  const references = input.reference ?? [];
  const rulesetHash = stableHashOf({ bands: CRAFT_BANDS, checks: CRAFT_CHECKS.map((c) => c.id), probe: CRAFT_PROBE_VERSION });
  const inputHash = stableHashOf(input);
  const evidence: Array<Record<string, unknown>> = [];
  const results: Array<{ checkId: CraftCheckId; targetId: string; verdict: Verdict; evidenceRefs: string[]; rationale: string; remediation?: string }> = [];
  const firstSeen = new Map<string, string>();
  const firstFix = new Map<CraftCheckId, string>();
  const failed = new Set<CraftCheckId>();
  const located = input.measurements.map((m, i) => ({ targetId: targetIds[i]!, viewport: m.viewport }));
  const targets = input.measurements.map((m, index) => {
    const targetId = targetIds[index]!;
    // A long targetId (a URL, say) would be repeated in every evidence id and pointer and break the budget, so those use
    // a hash of it and the viewport instead; results and evidence still carry the targetId itself.
    const evidenceKey = targetId.length > SHORT_TARGET_ID ? stableHashOf(targetId).slice(7, 23) : targetId;
    const pointer = pointerTo(located, index);
    const evidenceId = (outcome: string) => `craft:${evidenceKey}:${outcome}`;
    const reports: CraftCheckReport[] = [
      checkFaces(m, t, input.pageRole), checkSynthesis(m, t), checkScriptMatch(m, t),
      checkTracking(m, t), checkLeading(m, t), checkSizeScale(m, t, input.pageRole), checkLineBreaks(m, t), checkHeadingLastLine(m, t),
      checkColor(m, t), checkSpacing(m, t), checkIcons(m, t), checkImages(m, t), checkFigures(m, t),
    ];
    const measuredChars = m.styles.reduce((sum, s) => sum + s.chars, 0);
    const hiddenChars = m.page.hiddenChars ?? 0;
    const unanswered = (ids: readonly CraftCheckId[], note: string) => {
      for (const report of reports) if (ids.includes(report.checkId)) { report.verdict = 'NOT_VERIFIED'; report.items = []; report.note = note; }
    };
    // Fallback fonts make every font finding unreliable. Hidden or missing text only withholds a pass: what the probe
    // did see on visible text, such as a broken Korean word or a sideways scroll, still stands.
    if (!m.fontsReady) unanswered(FONT_CHECKS, t.fontsLoading);
    if (measuredChars < CRAFT_BANDS.minMeasuredChars || hiddenChars > measuredChars) {
      for (const report of reports) {
        if (!TEXT_CHECKS.includes(report.checkId)) continue;
        if (report.verdict === 'PASS') report.verdict = 'NOT_VERIFIED';
        if (report.verdict !== 'NOT_APPLICABLE') report.note = [report.note, t.lowCoverage(measuredChars, hiddenChars)].filter(Boolean).join(' ');
      }
    }
    reports.push({
      checkId: 'craft-decoration-purpose', verdict: 'NOT_VERIFIED', items: [],
      note: m.decorations.length ? t.decorations(m.decorations.slice(0, 3).map((d) => `${d.sel} ${d.w}×${d.h}`).join(', ')) : t.noDecorations,
    });
    const comparison = references.length ? compareWithReferences(m, references) : null;
    const outside = comparison ? comparison.rows.filter((row) => row.outside) : [];
    reports.push({ checkId: 'craft-reference-match', verdict: 'NOT_VERIFIED', items: outside.map((row) => `${row.metric}: ${row.page} vs ${row.references.join('/')}`), note: comparison ? t.reference(outside.length) : t.noReference });
    const contentHash = stableHashOf(m);
    const outcomeOf = (v: Verdict) => (v === 'PASS' ? 'passed' : v === 'NOT_APPLICABLE' ? 'inapplicable' : v === 'NOT_VERIFIED' ? 'cant-tell' : 'failed');
    for (const outcome of ['failed', 'cant-tell', 'passed', 'inapplicable'] as const) {
      const group = reports.filter((r) => outcomeOf(r.verdict) === outcome);
      if (!group.length) continue;
      evidence.push({
        id: evidenceId(outcome), targetId, type: 'computed-style', phase: 'static', method: 'browser', outcome, contentHash,
        summary: `craft probe at ${m.viewport.width}×${m.viewport.height}: ${group.length} ${outcome}`,
      });
    }
    // From the second level on, a fix repeated at another viewport points to the first one.
    const remediationFor = (checkId: CraftCheckId) => {
      const first = firstFix.get(checkId);
      if (first && level >= 2) return t.sameFix(first);
      if (!first) firstFix.set(checkId, pointer);
      return text(CRAFT_CHECKS.find((c) => c.id === checkId)!.fix, locale);
    };
    for (const report of reports) {
      if (report.verdict === 'RISK') failed.add(report.checkId);
      const shown = report.items.slice(0, detail.items).map(clip);
      const summary = report.items.length ? (shown.length ? `${t.found(report.items.length).trimEnd()} ${shown.join('; ')}${report.items.length > shown.length ? ' …' : ''}` : t.count(report.items.length))
        : report.verdict === 'NOT_APPLICABLE' ? t.none : report.verdict === 'NOT_VERIFIED' && !report.note ? t.manual : report.verdict === 'NOT_VERIFIED' ? '' : t.clean;
      // The same findings at another viewport point to the first one instead of repeating them.
      let rationale = [summary, report.note].filter(Boolean).join(' ');
      const key = `${report.checkId}|${report.verdict}|${rationale}`;
      const first = firstSeen.get(key);
      if (first && rationale.length > t.same(first).length + 10) rationale = t.same(first);
      else if (!first) firstSeen.set(key, pointer);
      // The validator asks every FIX_NOW for its remediation; RISK fixes are listed once in fixes.
      results.push({
        checkId: report.checkId, targetId, verdict: report.verdict, evidenceRefs: [evidenceId(outcomeOf(report.verdict))], rationale,
        ...(report.verdict === 'FIX_NOW' ? { remediation: remediationFor(report.checkId) } : {}),
      });
    }
    return {
      targetId, viewport: m.viewport, fontsReady: m.fontsReady, metrics: craftMetrics(m),
      ...(comparison ? { reference: { references: comparison.references.map((name) => clipTo(name, ECHO[level]!.chars)), outside: outside.slice(0, level >= 2 ? 4 : outside.length).map(({ metric, page, references: values }) => ({ metric, page, references: values })) } } : {}),
      ...(m.limits.length ? { probeLimits: m.limits.slice(0, ECHO[level]!.items).map((limit) => clipTo(limit, ECHO[level]!.chars)) } : {}),
    };
  });
  const fixNow = new Set(results.filter((r) => r.verdict === 'FIX_NOW').map((r) => r.checkId));
  const fixes = Object.fromEntries(CRAFT_CHECKS.filter((check) => failed.has(check.id) && !fixNow.has(check.id)).map((check) => [check.id, text(check.fix, locale)]));
  const widths = input.measurements.map((m) => m.viewport.width);
  return {
    identity: { schema: CRAFT_AUDIT_SCHEMA, rulesetHash, inputHash, producer: { name: 'web-stylebook-mcp audit_rendered_craft', version: SERVER_VERSION } },
    locale, ...(input.pageRole ? { pageRole: input.pageRole } : {}),
    targets, evidence, results, fixes,
    next: [...(widths.some((w) => w <= CRAFT_BANDS.narrowViewport) && widths.some((w) => w >= CRAFT_BANDS.wideViewport) ? [] : [t.widths]), t.record],
    limits: [t.boundary, ...(level ? [t.compacted] : [])],
  };
}

export type CraftAuditResult = ReturnType<typeof buildCraftAudit>;

/** The text fallback: verdicts per target and the first finding of each check, without the evidence objects. */
export function renderCraftAudit(result: CraftAuditResult): string {
  const t = say[result.locale];
  const lines = [`# ${t.heading} (${result.locale}) · input ${result.identity.inputHash.slice(7, 19)}`];
  const short = (id: string) => id.replace('craft-', '');
  const repeats = new Set(result.targets.map((_, index) => t.same(pointerTo(result.targets, index))));
  // A shortened result can leave only a count, which the verdict line already implies.
  const countOnly = new RegExp(`^${t.count(0).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace('0', '\\d+')}$`);
  for (const target of result.targets) {
    lines.push(`## ${target.targetId} (${target.viewport.width}×${target.viewport.height})${target.fontsReady ? '' : ` ${t.loading}`}`);
    const mine = result.results.filter((r) => r.targetId === target.targetId);
    for (const verdict of ['FIX_NOW', 'RISK', 'PASS', 'NOT_VERIFIED'] as const) {
      const ids = mine.filter((r) => r.verdict === verdict).map((r) => short(r.checkId));
      if (ids.length) lines.push(`${verdict}: ${ids.join(', ')}`);
    }
    for (const res of mine) {
      if ((res.verdict === 'FIX_NOW' || res.verdict === 'RISK') && !repeats.has(res.rationale) && !countOnly.test(res.rationale)) lines.push(`- ${short(res.checkId)}: ${res.rationale.split('; ')[0]}${res.rationale.includes('; ') ? ' …' : ''}`);
    }
    if (target.reference?.outside.length) lines.push(`- reference: ${target.reference.outside.map((row) => `${row.metric} ${row.page} vs ${row.references.join('/')}`).join('; ')}`);
  }
  if (result.results.some((r) => r.verdict === 'FIX_NOW' || r.verdict === 'RISK')) lines.push(`${t.fixes}: ${CRAFT_GUIDE_URI}/${result.locale} (checks[].fix)`);
  lines.push(...result.next.map((line) => `${t.next}: ${line}`), ...result.limits);
  return lines.join('\n');
}
