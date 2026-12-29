import { stableHashOf } from '../catalog/stable-hash.js';
import { BREAKPOINT_BANDS, describeViewportRange, widthInRange } from '../audit/check-scope.js';
import { pointerTo } from '../craft/evaluate.js';
import { CRAFT_PROBE_URI, CRAFT_PROBE_VERSION } from '../craft/probe.js';
import type { CraftMeasurement } from '../craft/types.js';
import { SERVER_VERSION } from '../server-info.js';
import { interactionStateFix } from '../structure/interaction-states.js';
import type { Lang } from '../types.js';
import { isThemeCheck, paintedDark, renderedTheme, THEME_BANDS, THEME_CHECK_IDS, themeFix } from './themes.js';

/**
 * audit_rendered_checks: answer audit-plan checks that a rendered page settles, from craft probe measurements (probe 3)
 * and the host's own screenshots. no-horizontal-scroll reads page.overflowX in each breakpoint band,
 * body-text-meets-contrast reads ux.contrast, keyboard-focus-is-visible reads ux.focus, and the opt-in
 * interaction-hover-feedback records what the host saw when it pointed at controls, because a page script cannot hover.
 * The opt-in themes checks (probe 4) read the same contrast and focus on a dark and a forced-colors render, and the
 * root's color-scheme on the dark one, in a call of their own; each target carries the theme its render was made in.
 * Deterministic and offline: the server never opens a page or an image; artifactRef is the host's own reference.
 */
export const RENDERED_CHECKS_SCHEMA = 'webstylebook.rendered-checks.v1';
/**
 * The whole tool result (text and structuredContent) stays under this with 64-character targetIds, nine screenshots
 * with 120-character artifactRefs, contentHash and capturedAt, and every check a call may ask: three measurements and
 * the four checks of the default and interaction-states groups, or five measurements and the three theme checks. It
 * covers three viewports where audit_rendered_craft and audit_rendered_ux cover two in 16 KiB. The seven checks in
 * one call took up to 23 KiB, mostly evidence and results the validator needs, so the theme checks have a call of
 * their own.
 */
export const RENDERED_CHECKS_BUDGET_BYTES = 20 * 1024;
/**
 * Three measurements cover the three no-horizontal-scroll bands in one call. A call of theme checks takes five, the
 * three light renders and a dark and a forced-colors one, because each target of the audit needs a theme result.
 * Nine screenshots are a page and a focus capture per band and three hover captures.
 */
export const RENDERED_LIMITS = { measurements: 3, themeMeasurements: 5, screenshots: 9 } as const;
export const RENDERED_CHECK_IDS = ['no-horizontal-scroll', 'body-text-meets-contrast', 'keyboard-focus-is-visible', 'interaction-hover-feedback', ...THEME_CHECK_IDS] as const;
export type RenderedCheckId = (typeof RENDERED_CHECK_IDS)[number];
/** The checks of the default audit plan; interaction-hover-feedback belongs to the opt-in interaction-states group, the theme-* checks to the opt-in themes group. */
export const DEFAULT_RENDERED_CHECKS: readonly RenderedCheckId[] = ['no-horizontal-scroll', 'body-text-meets-contrast', 'keyboard-focus-is-visible'];
export const SCREENSHOT_SUBJECTS = ['page', 'focus', 'hover'] as const;
const CONTRAST = { normal: 4.5, large: 3 } as const;

export interface RenderedScreenshot {
  targetId: string;
  /** page: the viewport as rendered; focus: a control focused with the Tab key; hover: a control under the pointer. */
  shows: (typeof SCREENSHOT_SUBJECTS)[number];
  artifactRef: string;
  /** The control in the picture (focus, hover). */
  selector?: string;
  /** hover: the control looked different under the pointer than without it. */
  changed?: boolean;
  contentHash?: string;
  capturedAt?: string;
}

export interface AuditRenderedChecksInput {
  measurements: CraftMeasurement[];
  checks?: RenderedCheckId[];
  screenshots?: RenderedScreenshot[];
  locale?: Lang;
}

export class RenderedChecksError extends Error {}

type Verdict = 'PASS' | 'FIX_NOW' | 'RISK' | 'NOT_APPLICABLE' | 'NOT_VERIFIED';
type Outcome = 'passed' | 'failed' | 'cant-tell';
interface Evidence {
  id: string; targetId: string; type: 'dom' | 'computed-style' | 'interaction' | 'screenshot'; phase: 'static' | 'after'; method: 'browser';
  summary: string; outcome?: Outcome | 'inapplicable'; actual?: Record<string, string | number | boolean | null>; expected?: Record<string, number>;
  artifactRef?: string; contentHash?: string; capturedAt?: string;
}
interface Result { checkId: RenderedCheckId; targetId: string; verdict: Verdict; evidenceRefs: string[]; rationale: string; remediation?: string }

interface Wording {
  heading: string; next: string; fix: string; oldProbe: (version: string) => string;
  noScroll: (size: string) => string; scrolls: (px: number, size: string) => string; past: (list: string) => string;
  needPage: string; scrollFix: (list: string) => string;
  contrastBelow: (n: number, list: string) => string; contrastUnknown: (n: number, list: string) => string; contrastPass: (n: number, lowest: string) => string;
  contrastNone: string; contrastCapped: string; contrastFix: string;
  focusNone: (n: number, list: string) => string; focusUnknown: (n: number) => string; focusPass: (n: number) => string; focusNoControls: string;
  needFocus: string; focusFix: string;
  hoverNeeded: (list: string) => string; hoverPhone: string; hoverPass: (n: number) => string; hoverFail: (n: number, list: string) => string;
  bands: (missing: string) => string; capturePages: string; tabTo: (selector: string) => string; record: (groups: string[]) => string;
  same: (target: string) => string; sameFix: (target: string) => string;
  lightRender: string; stayedLight: (darkPct: number) => string; forcedRender: string; notForced: string; forcedContrast: string;
  schemeDark: (scheme: string) => string; schemeLight: (scheme: string) => string;
  renderDark: string; renderForced: string;
  limits: string[];
}

const s = (n: number) => (n === 1 ? '' : 's');
const verb = (n: number, one: string, many: string) => (n === 1 ? one : many);

const say: Record<Lang, Wording> = {
  en: {
    heading: 'Rendered checks', next: 'Next', fix: 'Fixes',
    oldProbe: (version) => `This measurement comes from probe ${version}, which does not measure this; run probe ${CRAFT_PROBE_VERSION} from ${CRAFT_PROBE_URI} again.`,
    noScroll: (size) => `No sideways scroll at ${size}.`, scrolls: (px, size) => `The page scrolls sideways by ${px}px at ${size}.`,
    past: (list) => ` Past the edge: ${list}.`,
    needPage: 'Pass a screenshot of this viewport (screenshots, shows "page") to assert it.',
    scrollFix: (list) => `Keep ${list || 'the widest element'} inside the viewport: max-width: 100% on media, min-width: 0 on flex and grid children, overflow-wrap: anywhere on long words, and an overflow-x: auto wrapper around wide tables and code.`,
    contrastBelow: (n, list) => `${n} text element${s(n)} under WCAG AA: ${list}.`,
    contrastUnknown: (n, list) => `${n} text element${s(n)} ${verb(n, 'sits', 'sit')} on a background the probe could not resolve (${list}); check ${verb(n, 'it', 'them')} in a screenshot.`,
    contrastPass: (n, lowest) => `${n} text element${s(n)} ${verb(n, 'meets', 'meet')} WCAG AA; the lowest is ${lowest}:1.`,
    contrastNone: 'The probe found no visible text to measure.',
    contrastCapped: 'The page has more elements than the probe checks, so text past the cap was not measured.',
    contrastFix: 'Darken or lighten each listed text color or its background until it reaches 4.5:1 (3:1 for text of 24px, or 18.66px bold); the text and textMuted colors from compose_design_tokens pass on the style\'s surfaces.',
    focusNone: (n, list) => `${n} control${s(n)} ${verb(n, 'shows', 'show')} no focus style: ${list}.`,
    focusUnknown: (n) => `${n} control${s(n)} did not match :focus-visible after a script focus, so a keyboard-only style may not have applied; reload the page, run the probe before clicking anything, or check ${verb(n, 'it', 'them')} with Tab.`,
    focusPass: (n) => `${verb(n, 'The control changes', `All ${n} controls change`)} when focused.`,
    focusNoControls: 'No control took focus from script.',
    needFocus: 'Pass a screenshot taken after pressing Tab (screenshots, shows "focus") to assert it.',
    focusFix: 'Give each listed control a :focus-visible style: an outline or box-shadow of at least 2px in a color that stands out from the background, not removed by outline: none.',
    hoverNeeded: (list) => `Point at two or three buttons or button-like links with the mouse${list ? ` (for example ${list})` : ''}, capture each, and pass screenshots with shows "hover", the selector and changed.`,
    hoverPhone: 'A phone has no pointer to hover with; point at the controls at a wider viewport.',
    hoverPass: (n) => `${verb(n, 'The control', `All ${n} controls`)} changed under the pointer.`,
    hoverFail: (n, list) => `${n} control${s(n)} did not change under the pointer: ${list}.`,
    same: (target) => `Same as ${target}.`, sameFix: (target) => `Same fix as ${target}.`,
    lightRender: 'A light render; this check is judged on a dark one.',
    stayedLight: (pct) => `The page stayed light when the browser asked for dark (${pct}% of its painted area is dark), so it has no dark theme that follows the setting. If it has a theme switch, turn it on and measure again.`,
    forcedRender: 'A forced-colors render; this check is judged on a dark one without forced colors.',
    notForced: 'No forced colors here; this check is judged on a render with forced-colors: active.',
    forcedContrast: 'Forced colors replace the page\'s colors, so text contrast is judged on a render without them.',
    schemeDark: (scheme) => `The root's color-scheme is "${scheme}" on the dark render.`,
    schemeLight: (scheme) => `The root's color-scheme is "${scheme}" on the dark render, so the browser draws form fields and scrollbars light.`,
    renderDark: 'For the dark-theme checks, measure a render with prefers-color-scheme: dark (page.emulateMedia({ colorScheme: \'dark\' })) or the page\'s own dark theme on.',
    renderForced: 'For theme-forced-colors-focus, measure a render with forced-colors: active (page.emulateMedia({ forcedColors: \'active\' })), press Tab and pass the capture with shows "focus".',
    bands: (missing) => `no-horizontal-scroll needs a target in each band; measure at ${missing} as well.`,
    capturePages: 'Capture each measured viewport and pass it in screenshots with shows "page"; without it no-horizontal-scroll stays NOT_VERIFIED.',
    tabTo: (selector) => `Press Tab until ${selector} has focus, capture the screen, and pass it in screenshots with shows "focus".`,
    record: (groups) => `Submit these evidence and results with those of your other audit_rendered_checks calls to validate_design_audit_result, one target per targetId with its viewport and theme.${groups.length ? ` includeGroups replaces the default groups, so list them and ${groups.join(' and ')}.` : ''}`,
    limits: [
      'Contrast comes from CSS colors; text over an image, a gradient, an overlay or a filter stays unknown.',
      'The probe gives focus with element.focus(), not the Tab key; the screenshot after Tab settles the verdict.',
    ],
  },
  ko: {
    heading: '렌더 검사', next: '다음', fix: '수정 방법',
    oldProbe: (version) => `이 측정값은 probe ${version}에서 나와서 이 항목을 재지 않았습니다. ${CRAFT_PROBE_URI}의 probe ${CRAFT_PROBE_VERSION}을 다시 실행하세요.`,
    noScroll: (size) => `${size}에서 가로 스크롤이 없습니다.`, scrolls: (px, size) => `${size}에서 페이지가 가로로 ${px}px 스크롤됩니다.`,
    past: (list) => ` 화면 밖으로 나간 요소: ${list}.`,
    needPage: '판정을 확정하려면 이 뷰포트의 스크린샷을 screenshots(shows "page")로 넘기세요.',
    scrollFix: (list) => `${list || '가장 넓은 요소'}를 뷰포트 안에 두세요. 미디어에는 max-width: 100%, flex·grid 자식에는 min-width: 0, 긴 낱말에는 overflow-wrap: anywhere를 주고, 넓은 표와 코드는 overflow-x: auto 상자로 감싸세요.`,
    contrastBelow: (n, list) => `WCAG AA에 못 미치는 글자 요소 ${n}개: ${list}.`,
    contrastUnknown: (n, list) => `글자 요소 ${n}개는 probe가 배경을 알아내지 못했습니다(${list}). 스크린샷에서 확인하세요.`,
    contrastPass: (n, lowest) => `글자 요소 ${n}개가 WCAG AA를 지킵니다. 가장 낮은 값은 ${lowest}:1입니다.`,
    contrastNone: 'probe가 잴 보이는 글자를 찾지 못했습니다.',
    contrastCapped: '페이지의 요소가 probe의 검사 한도보다 많아서, 한도 뒤의 글자는 재지 않았습니다.',
    contrastFix: '목록의 글자 색이나 배경을 더 어둡게 또는 밝게 해서 4.5:1(24px 이상, 굵은 18.66px 이상은 3:1)을 넘기세요. compose_design_tokens의 text와 textMuted 색은 스타일의 면 위에서 기준을 지킵니다.',
    focusNone: (n, list) => `focus 표시가 없는 컨트롤 ${n}개: ${list}.`,
    focusUnknown: (n) => `컨트롤 ${n}개는 스크립트 focus 뒤에 :focus-visible이 맞지 않아서, 키보드 전용 스타일이 적용되지 않았을 수 있습니다. 페이지를 새로 열고 아무것도 누르기 전에 probe를 실행하거나, Tab으로 직접 확인하세요.`,
    focusPass: (n) => `컨트롤 ${n}개 모두 focus를 받으면 모양이 바뀝니다.`,
    focusNoControls: '스크립트로 focus를 받은 컨트롤이 없습니다.',
    needFocus: '판정을 확정하려면 Tab을 누른 뒤 찍은 스크린샷을 screenshots(shows "focus")로 넘기세요.',
    focusFix: '목록의 컨트롤마다 :focus-visible 스타일을 주세요. 배경과 구별되는 색으로 2px 이상의 outline이나 box-shadow를 쓰고, outline: none으로 지우지 마세요.',
    hoverNeeded: (list) => `마우스로 버튼이나 버튼 모양 링크 두세 개를 가리키고${list ? `(예: ${list})` : ''} 각각 캡처한 뒤, shows "hover", selector, changed를 넣어 screenshots로 넘기세요.`,
    hoverPhone: '휴대폰에는 가리킬 포인터가 없습니다. 더 넓은 뷰포트에서 컨트롤을 가리켜 보세요.',
    hoverPass: (n) => `컨트롤 ${n}개 모두 포인터를 올리면 모양이 바뀝니다.`,
    hoverFail: (n, list) => `포인터를 올려도 바뀌지 않는 컨트롤 ${n}개: ${list}.`,
    same: (target) => `${target}와 같은 결과입니다.`, sameFix: (target) => `${target}와 같은 수정입니다.`,
    lightRender: '밝은 렌더입니다. 이 검사는 어두운 렌더에서 판정합니다.',
    stayedLight: (pct) => `브라우저가 다크를 요청했는데 페이지가 밝게 남았습니다(칠한 면적의 ${pct}%가 어두움). 설정을 따르는 다크 테마가 없습니다. 테마 전환 버튼이 있으면 켜고 다시 재세요.`,
    forcedRender: '강제 색상 렌더입니다. 이 검사는 강제 색상이 없는 어두운 렌더에서 판정합니다.',
    notForced: '강제 색상이 없는 렌더입니다. 이 검사는 forced-colors: active 렌더에서 판정합니다.',
    forcedContrast: '강제 색상이 페이지의 색을 바꾸므로, 글자 대비는 강제 색상이 없는 렌더에서 판정합니다.',
    schemeDark: (scheme) => `어두운 렌더에서 루트의 color-scheme은 "${scheme}"입니다.`,
    schemeLight: (scheme) => `어두운 렌더에서 루트의 color-scheme이 "${scheme}"이라서 브라우저가 입력 칸과 스크롤 막대를 밝게 그립니다.`,
    renderDark: '다크 테마 검사에는 prefers-color-scheme: dark(page.emulateMedia({ colorScheme: \'dark\' }))나 페이지의 다크 테마를 켠 렌더를 재세요.',
    renderForced: 'theme-forced-colors-focus에는 forced-colors: active(page.emulateMedia({ forcedColors: \'active\' })) 렌더를 재고, Tab을 누른 화면을 shows "focus"로 넘기세요.',
    bands: (missing) => `no-horizontal-scroll은 구간마다 대상이 하나씩 있어야 합니다. ${missing}에서도 재세요.`,
    capturePages: '잰 뷰포트마다 화면을 캡처해 screenshots(shows "page")로 넘기세요. 없으면 no-horizontal-scroll은 NOT_VERIFIED로 남습니다.',
    tabTo: (selector) => `${selector}에 focus가 갈 때까지 Tab을 누르고, 화면을 캡처해 screenshots(shows "focus")로 넘기세요.`,
    record: (groups) => `evidence와 results는 다른 audit_rendered_checks 호출의 것과 함께 validate_design_audit_result에 제출하세요. 대상은 targetId마다 하나이고 viewport와 theme을 그대로 넣으세요.${groups.length ? ` includeGroups는 기본 그룹을 대신하므로 기본 그룹과 ${groups.join(', ')}를 함께 넣으세요.` : ''}`,
    limits: [
      '대비는 CSS 색으로 계산합니다. 이미지, 그라디언트, 덮개, 필터 위의 글자는 판단 못 함으로 둡니다.',
      'probe는 Tab 키가 아니라 element.focus()로 focus를 줍니다. 판정은 Tab 뒤의 스크린샷으로 확정합니다.',
    ],
  },
  ja: {
    heading: '描画検査', next: '次', fix: '直し方',
    oldProbe: (version) => `この測定値は probe ${version} のもので、この項目を測っていません。${CRAFT_PROBE_URI} の probe ${CRAFT_PROBE_VERSION} を実行し直してください。`,
    noScroll: (size) => `${size} で横スクロールはありません。`, scrolls: (px, size) => `${size} でページが横に ${px}px スクロールします。`,
    past: (list) => ` 画面外にはみ出した要素: ${list}。`,
    needPage: '判定を確定するには、このビューポートのスクリーンショットを screenshots(shows "page")で渡してください。',
    scrollFix: (list) => `${list || '最も幅の広い要素'}をビューポート内に収めてください。メディアには max-width: 100%、flex・grid の子には min-width: 0、長い語には overflow-wrap: anywhere を付け、幅の広い表やコードは overflow-x: auto の箱で包みます。`,
    contrastBelow: (n, list) => `WCAG AA に届かない文字要素 ${n} 件: ${list}。`,
    contrastUnknown: (n, list) => `文字要素 ${n} 件は probe が背景を特定できませんでした(${list})。スクリーンショットで確かめてください。`,
    contrastPass: (n, lowest) => `文字要素 ${n} 件が WCAG AA を満たします。最も低い値は ${lowest}:1 です。`,
    contrastNone: 'probe は測れる見える文字を見つけませんでした。',
    contrastCapped: 'ページの要素が probe の検査上限より多いため、上限より後の文字は測っていません。',
    contrastFix: '一覧の文字色か背景を暗く、または明るくして 4.5:1(24px以上、太字18.66px以上は 3:1)を超えるようにしてください。compose_design_tokens の text と textMuted の色はスタイルの面の上で基準を満たします。',
    focusNone: (n, list) => `フォーカス表示のないコントロール ${n} 件: ${list}。`,
    focusUnknown: (n) => `コントロール ${n} 件はスクリプトでのフォーカス後に :focus-visible が一致せず、キーボード専用のスタイルが効いていない可能性があります。ページを開き直し、何もクリックせずに probe を実行するか、Tab で確かめてください。`,
    focusPass: (n) => `コントロール ${n} 件すべてがフォーカスで見た目を変えます。`,
    focusNoControls: 'スクリプトでフォーカスを受けたコントロールがありません。',
    needFocus: '判定を確定するには、Tab を押した後のスクリーンショットを screenshots(shows "focus")で渡してください。',
    focusFix: '一覧のコントロールごとに :focus-visible のスタイルを付けてください。背景と見分けられる色で2px以上の outline か box-shadow を使い、outline: none で消さないでください。',
    hoverNeeded: (list) => `マウスでボタンやボタン型リンクを二つか三つ指し${list ? `(例: ${list})` : ''}、それぞれ撮影して shows "hover"、selector、changed を付けて screenshots で渡してください。`,
    hoverPhone: 'スマートフォンには指すポインターがありません。より広いビューポートでコントロールを指してください。',
    hoverPass: (n) => `コントロール ${n} 件すべてがポインターで見た目を変えます。`,
    hoverFail: (n, list) => `ポインターを当てても変わらないコントロール ${n} 件: ${list}。`,
    same: (target) => `${target} と同じ結果です。`, sameFix: (target) => `${target} と同じ直し方です。`,
    lightRender: '明るい描画です。この検査は暗い描画で判定します。',
    stayedLight: (pct) => `ブラウザーがダークを求めてもページは明るいままでした(塗った面積の ${pct}% が暗い)。設定に従うダークテーマがありません。テーマの切り替えがあればオンにして測り直してください。`,
    forcedRender: '強制カラーの描画です。この検査は強制カラーのない暗い描画で判定します。',
    notForced: '強制カラーのない描画です。この検査は forced-colors: active の描画で判定します。',
    forcedContrast: '強制カラーがページの色を置き換えるため、文字のコントラストは強制カラーのない描画で判定します。',
    schemeDark: (scheme) => `暗い描画でルートの color-scheme は "${scheme}" です。`,
    schemeLight: (scheme) => `暗い描画でルートの color-scheme が "${scheme}" なので、ブラウザーは入力欄とスクロールバーを明るく描きます。`,
    renderDark: 'ダークテーマの検査には、prefers-color-scheme: dark(page.emulateMedia({ colorScheme: \'dark\' }))かページのダークテーマをオンにした描画を測ってください。',
    renderForced: 'theme-forced-colors-focus には、forced-colors: active(page.emulateMedia({ forcedColors: \'active\' }))の描画を測り、Tab を押した画面を shows "focus" で渡してください。',
    bands: (missing) => `no-horizontal-scroll は帯ごとに対象が一つずつ必要です。${missing} でも測ってください。`,
    capturePages: '測ったビューポートごとに画面を撮影し、screenshots(shows "page")で渡してください。ないと no-horizontal-scroll は NOT_VERIFIED のままです。',
    tabTo: (selector) => `${selector} にフォーカスが移るまで Tab を押し、画面を撮影して screenshots(shows "focus")で渡してください。`,
    record: (groups) => `evidence と results は、ほかの audit_rendered_checks 呼び出しの分と合わせて validate_design_audit_result に提出してください。対象は targetId ごとに一つで、viewport と theme をそのまま入れます。${groups.length ? `includeGroups は既定のグループを置き換えるため、既定のグループと ${groups.join('・')} を並べてください。` : ''}`,
    limits: [
      'コントラストは CSS の色から計算します。画像・グラデーション・覆い・フィルターの上の文字は判断できずとします。',
      'probe は Tab キーではなく element.focus() でフォーカスを与えます。判定は Tab 後のスクリーンショットで確定します。',
    ],
  },
};

const SHORT_TARGET_ID = 32;
const clip = (value: string, chars: number) => (value.length > chars ? `${value.slice(0, chars - 1)}…` : value);
const list = (items: string[], max = 3) => `${items.slice(0, max).join(', ')}${items.length > max ? ' …' : ''}`;

export function auditRenderedChecks(input: AuditRenderedChecksInput) {
  const locale = input.locale ?? 'en';
  const t = say[locale];
  const checks = RENDERED_CHECK_IDS.filter((id) => (input.checks?.length ? input.checks : DEFAULT_RENDERED_CHECKS).includes(id));
  const themeCall = checks.some(isThemeCheck);
  if (themeCall && !checks.every(isThemeCheck)) {
    throw new RenderedChecksError(`ask the theme-* checks in a call of their own, with the light renders of your other calls and a dark and a forced-colors render (up to ${RENDERED_LIMITS.themeMeasurements} measurements), and the other checks in another call`);
  }
  if (!input.measurements?.length) throw new RenderedChecksError(`measurements is empty: run the probe from ${CRAFT_PROBE_URI} in the rendered page and pass what it returns`);
  const limit = themeCall ? RENDERED_LIMITS.themeMeasurements : RENDERED_LIMITS.measurements;
  if (input.measurements.length > limit) {
    throw new RenderedChecksError(`at most ${limit} measurements per call${themeCall ? '' : ` (${RENDERED_LIMITS.themeMeasurements} in a call of only theme-* checks)`}`);
  }
  const targetIds = input.measurements.map((m, i) => m.targetId ?? `viewport-${m.viewport.width}${input.measurements.filter((x) => x.viewport.width === m.viewport.width).length > 1 ? `-${i + 1}` : ''}`);
  if (new Set(targetIds).size !== targetIds.length) throw new RenderedChecksError('targetId values must be unique');
  const screenshots = input.screenshots ?? [];
  for (const shot of screenshots) {
    if (!targetIds.includes(shot.targetId)) throw new RenderedChecksError(`screenshot '${shot.artifactRef}' names target '${shot.targetId}', which no measurement has; targets: ${targetIds.join(', ')}`);
    if (shot.shows === 'hover' && (!shot.selector || typeof shot.changed !== 'boolean')) throw new RenderedChecksError(`hover screenshot '${shot.artifactRef}' needs selector and changed`);
  }

  const evidence: Evidence[] = [];
  const results: Result[] = [];
  const next: string[] = [];
  const targets = input.measurements.map((m, index) => {
    const targetId = targetIds[index]!;
    const key = targetId.length > SHORT_TARGET_ID ? stableHashOf(targetId).slice(7, 23) : targetId;
    // The host submits a theme call's evidence beside that of the call that answered the default checks on the same
    // render, whose contrast, focus and screenshot records would otherwise carry the same ids.
    const id = (part: string) => `${themeCall ? 'themes' : 'rendered'}:${key}:${part}`;
    const size = `${m.viewport.width}×${m.viewport.height}`;
    const band = BREAKPOINT_BANDS.find((range) => widthInRange(m.viewport.width, range))!;
    const contentHash = stableHashOf(m);
    const mine = screenshots.filter((shot) => shot.targetId === targetId);
    const shotIds = new Map<RenderedScreenshot, string>();
    const cite = (shot: RenderedScreenshot) => {
      let ref = shotIds.get(shot);
      if (ref) return ref;
      ref = id(`${shot.shows}-${shotIds.size + 1}`);
      shotIds.set(shot, ref);
      evidence.push({
        id: ref, targetId, type: 'screenshot', phase: shot.shows === 'page' ? 'static' : 'after', method: 'browser',
        summary: `${shot.shows} screenshot${shot.selector ? `: ${clip(shot.selector, 40)}` : ''}`, artifactRef: shot.artifactRef,
        ...(shot.contentHash ? { contentHash: shot.contentHash } : {}), ...(shot.capturedAt ? { capturedAt: shot.capturedAt } : {}),
      });
      return ref;
    };
    const old = (checkId: RenderedCheckId) => results.push({ checkId, targetId, verdict: 'NOT_VERIFIED', evidenceRefs: [], rationale: t.oldProbe(m.probeVersion) });

    if (checks.includes('no-horizontal-scroll')) {
      const px = Math.round(m.page.overflowX);
      const failing = px > 1;
      const by = m.page.overflowBy ?? [];
      const byText = by.map((o) => `${clip(o.sel, 80)} +${o.px}px`);
      evidence.push({
        id: id('overflow'), targetId, type: 'dom', phase: 'static', method: 'browser', outcome: failing ? 'failed' : 'passed', contentHash,
        summary: `overflowX ${px}px at ${size}`,
        // A flat record: validate_design_audit_result takes scalars, arrays of scalars or one level of keys.
        actual: { overflowX: px, ...(byText.length ? { pastEdge: list(byText) } : {}) },
      });
      const page = mine.find((shot) => shot.shows === 'page');
      const verdict: Verdict = !page ? 'NOT_VERIFIED' : failing ? 'FIX_NOW' : 'PASS';
      results.push({
        checkId: 'no-horizontal-scroll', targetId, verdict, evidenceRefs: [id('overflow'), ...(page ? [cite(page)] : [])],
        rationale: [failing ? `${t.scrolls(px, size)}${byText.length ? t.past(list(byText)) : ''}` : t.noScroll(size), page ? '' : t.needPage].filter(Boolean).join(' '),
        ...(verdict === 'FIX_NOW' ? { remediation: t.scrollFix(list(by.map((o) => clip(o.sel, 80)), 2)) } : {}),
      });
    }

    const theme = m.theme ? renderedTheme(m.theme) : undefined;
    const darkPct = m.theme ? Math.round(m.theme.dark * 100) : 0;
    const contrastResult = (checkId: RenderedCheckId, fix: string) => {
      const c = m.ux?.contrast;
      if (!c) return old(checkId);
      const pairs = c.samples.map((p) => `${clip(p.sel, 60)} ${p.fg}/${p.bg} ${p.ratio.toFixed(2)}:1 (${p.px}px${p.large ? ', large' : ''})`);
      const unknown = c.unknownSamples.map((u) => `${clip(u.sel, 60)}: ${u.why}`);
      const outcome: Outcome = c.below ? 'failed' : c.unknown || c.capped || !c.checked ? 'cant-tell' : 'passed';
      const parts = [
        c.below ? t.contrastBelow(c.below, list(pairs)) : '',
        c.unknown ? t.contrastUnknown(c.unknown, list(unknown, 2)) : '',
        c.capped ? t.contrastCapped : '',
        !c.checked ? t.contrastNone : '',
        outcome === 'passed' ? t.contrastPass(c.checked, (c.lowest ?? 21).toFixed(2)) : '',
      ].filter(Boolean);
      evidence.push({
        id: id('contrast'), targetId, type: 'computed-style', phase: 'static', method: 'browser', outcome, contentHash,
        summary: `text contrast: ${c.checked} checked, ${c.below} below AA, ${c.unknown} unknown${c.lowest === null ? '' : `, lowest ${c.lowest.toFixed(2)}:1`}`,
        actual: { checked: c.checked, below: c.below, unknown: c.unknown, lowest: c.lowest },
        expected: { normalText: CONTRAST.normal, largeText: CONTRAST.large },
      });
      const verdict: Verdict = outcome === 'failed' ? 'FIX_NOW' : outcome === 'passed' ? 'PASS' : 'NOT_VERIFIED';
      results.push({ checkId, targetId, verdict, evidenceRefs: [id('contrast')], rationale: parts.join(' '), ...(verdict === 'FIX_NOW' ? { remediation: fix } : {}) });
    };
    const focusResult = (checkId: RenderedCheckId, fix: string) => {
      const f = m.ux?.focus;
      if (!f) return old(checkId);
      const outcome: Outcome = f.none ? 'failed' : f.checked && !f.unknown ? 'passed' : 'cant-tell';
      const missing = f.missing.map((x) => `${clip(x.sel, 60)}${x.label ? ` "${clip(x.label, 30)}"` : ''}`);
      evidence.push({
        id: id('focus'), targetId, type: 'interaction', phase: 'after', method: 'browser', outcome, contentHash,
        summary: `script focus: ${f.checked} focused, ${f.shown} changed, ${f.none} unchanged, ${f.unknown} undecided`, actual: { checked: f.checked, shown: f.shown, none: f.none, unknown: f.unknown },
      });
      const parts = [
        !f.checked ? t.focusNoControls : '',
        f.none ? t.focusNone(f.none, list(missing)) : '',
        f.unknown ? t.focusUnknown(f.unknown) : '',
        outcome === 'passed' ? t.focusPass(f.checked) : '',
      ].filter(Boolean);
      const shot = mine.find((s) => s.shows === 'focus');
      const verdict: Verdict = !shot || outcome === 'cant-tell' ? 'NOT_VERIFIED' : outcome === 'failed' ? 'FIX_NOW' : 'PASS';
      results.push({
        checkId, targetId, verdict, evidenceRefs: [id('focus'), ...(shot ? [cite(shot)] : [])],
        rationale: [...parts, !shot && outcome !== 'cant-tell' ? t.needFocus : ''].filter(Boolean).join(' '),
        ...(verdict === 'FIX_NOW' ? { remediation: fix } : {}),
      });
      if (!shot && f.checked) next.push(t.tabTo(f.missing[0]?.sel ?? f.shownSamples[0]?.sel ?? 'a control'));
    };
    // A render outside a theme check's scope answers NOT_APPLICABLE from the target's own theme, as a phone does for hover.
    const notHere = (checkId: RenderedCheckId, rationale: string, evidenceRefs: string[] = []) => results.push({ checkId, targetId, verdict: 'NOT_APPLICABLE', evidenceRefs, rationale });
    // A dark render the page stayed light on is the evidence that it has no dark theme following the setting.
    const stayedLight = () => {
      const ref = id('theme');
      if (!evidence.some((e) => e.id === ref)) {
        evidence.push({
          id: ref, targetId, type: 'computed-style', phase: 'static', method: 'browser', outcome: 'inapplicable', contentHash,
          summary: `prefers-color-scheme dark: ${darkPct}% of the painted area dark`,
          actual: { prefersDark: m.theme!.prefersDark, colorScheme: clip(m.theme!.colorScheme, 40), darkShare: m.theme!.dark },
        });
      }
      return [ref];
    };
    /** The dark checks run on a dark render the page painted dark; any other render answers NOT_APPLICABLE. */
    const darkRender = (checkId: RenderedCheckId) => {
      if (!m.theme) { old(checkId); return false; }
      if (theme === 'high-contrast') notHere(checkId, t.forcedRender);
      else if (theme === 'light') notHere(checkId, t.lightRender);
      else if (!paintedDark(m.theme)) notHere(checkId, t.stayedLight(darkPct), stayedLight());
      else return true;
      return false;
    };

    // On a dark or a forced-colors render the default checks take that theme's fix: a box-shadow ring, for one, is what
    // forced colors remove.
    if (checks.includes('body-text-meets-contrast')) {
      if (theme === 'high-contrast') results.push({ checkId: 'body-text-meets-contrast', targetId, verdict: 'NOT_VERIFIED', evidenceRefs: [], rationale: t.forcedContrast });
      else contrastResult('body-text-meets-contrast', m.theme && paintedDark(m.theme) ? themeFix('theme-dark-text-contrast', locale) : t.contrastFix);
    }
    if (checks.includes('keyboard-focus-is-visible')) focusResult('keyboard-focus-is-visible', theme === 'high-contrast' ? themeFix('theme-forced-colors-focus', locale) : t.focusFix);
    if (checks.includes('theme-dark-text-contrast') && darkRender('theme-dark-text-contrast')) contrastResult('theme-dark-text-contrast', themeFix('theme-dark-text-contrast', locale));
    if (checks.includes('theme-dark-color-scheme') && darkRender('theme-dark-color-scheme')) {
      const scheme = clip(m.theme!.colorScheme, 40);
      const declared = /\bdark\b/.test(scheme);
      evidence.push({
        id: id('color-scheme'), targetId, type: 'computed-style', phase: 'static', method: 'browser', outcome: declared ? 'passed' : 'failed', contentHash,
        summary: `root color-scheme "${scheme}" on the dark render`, actual: { colorScheme: scheme },
      });
      results.push({
        checkId: 'theme-dark-color-scheme', targetId, verdict: declared ? 'PASS' : 'RISK', evidenceRefs: [id('color-scheme')],
        rationale: declared ? t.schemeDark(scheme) : t.schemeLight(scheme),
        ...(declared ? {} : { remediation: themeFix('theme-dark-color-scheme', locale) }),
      });
    }
    if (checks.includes('theme-forced-colors-focus')) {
      if (!m.theme) old('theme-forced-colors-focus');
      else if (theme !== 'high-contrast') notHere('theme-forced-colors-focus', t.notForced);
      else focusResult('theme-forced-colors-focus', themeFix('theme-forced-colors-focus', locale));
    }

    if (checks.includes('interaction-hover-feedback')) {
      const hovers = mine.filter((shot) => shot.shows === 'hover');
      if (!hovers.length && band.id === 'narrow') {
        results.push({ checkId: 'interaction-hover-feedback', targetId, verdict: 'NOT_APPLICABLE', evidenceRefs: [], rationale: t.hoverPhone });
      } else if (!hovers.length) {
        const candidates = (m.ux?.firstView.emphasized ?? []).map((e) => clip(e.sel, 60));
        results.push({ checkId: 'interaction-hover-feedback', targetId, verdict: 'NOT_VERIFIED', evidenceRefs: [], rationale: t.hoverNeeded(list(candidates, 2)) });
      } else {
        const still = hovers.filter((shot) => !shot.changed).map((shot) => clip(shot.selector!, 60));
        const outcome: Outcome = still.length ? 'failed' : 'passed';
        evidence.push({
          // The host's own records are the durable reference: the hash of what it submitted.
          id: id('hover'), targetId, type: 'interaction', phase: 'after', method: 'browser', outcome, contentHash: stableHashOf(hovers),
          summary: `pointer: ${hovers.length} pointed at, ${still.length} unchanged`, actual: Object.fromEntries(hovers.map((shot) => [clip(shot.selector!, 60), shot.changed!])),
        });
        results.push({
          checkId: 'interaction-hover-feedback', targetId, verdict: still.length ? 'RISK' : 'PASS', evidenceRefs: [id('hover'), ...hovers.map(cite)],
          rationale: still.length ? t.hoverFail(still.length, list(still)) : t.hoverPass(hovers.length),
          ...(still.length ? { remediation: interactionStateFix('interaction-hover-feedback', locale) } : {}),
        });
      }
    }
    return { targetId, viewport: m.viewport, band: band.id, probeVersion: m.probeVersion, ...(theme ? { theme } : {}) };
  });

  if (checks.includes('no-horizontal-scroll')) {
    const missing = BREAKPOINT_BANDS.filter((range) => !targets.some((target) => target.band === range.id));
    if (missing.length) next.unshift(t.bands(missing.map(describeViewportRange).join(', ')));
    if (results.some((r) => r.checkId === 'no-horizontal-scroll' && r.verdict === 'NOT_VERIFIED')) next.push(t.capturePages);
  }
  if (input.measurements.some((m) => !m.ux?.contrast || !m.ux?.focus) && (checks.includes('body-text-meets-contrast') || checks.includes('keyboard-focus-is-visible'))) {
    next.push(t.oldProbe(input.measurements.find((m) => !m.ux?.contrast || !m.ux?.focus)!.probeVersion));
  }
  if (themeCall) {
    const unmeasured = input.measurements.find((m) => !m.theme);
    if (unmeasured) next.push(t.oldProbe(unmeasured.probeVersion));
    if (checks.some((check) => check.startsWith('theme-dark-')) && !targets.some((target) => target.theme === 'dark')) next.push(t.renderDark);
    if (checks.includes('theme-forced-colors-focus') && !targets.some((target) => target.theme === 'high-contrast')) next.push(t.renderForced);
  }
  // An includeGroups list replaces the default groups, so the plan names them beside each opt-in group asked for.
  next.push(t.record([...(checks.includes('interaction-hover-feedback') ? ['"interaction-states"'] : []), ...(themeCall ? ['"themes"'] : [])]));

  // The same finding or fix at another viewport points to the first one instead of repeating it, and on one target a
  // check with the verdict and rationale of an earlier check points to that check.
  const firstSeen = new Map<string, string>();
  for (const result of results) {
    const index = targets.findIndex((target) => target.targetId === result.targetId);
    const pointer = pointerTo(targets, index);
    const key = `${result.checkId}|${result.verdict}|${result.rationale}`;
    const hereKey = `${result.targetId}|${result.verdict}|${result.rationale}`;
    const first = firstSeen.get(key) ?? firstSeen.get(hereKey);
    if (!firstSeen.has(hereKey)) firstSeen.set(hereKey, result.checkId);
    // Bytes, not characters: a Korean or Japanese sentence costs three bytes a character.
    if (first && Buffer.byteLength(result.rationale) > Buffer.byteLength(t.same(first)) + 10) result.rationale = t.same(first);
    else if (!firstSeen.has(key)) firstSeen.set(key, pointer);
    if (!result.remediation) continue;
    const fixKey = `${result.checkId}|fix|${result.remediation}`;
    const firstFix = firstSeen.get(fixKey);
    if (firstFix) result.remediation = t.sameFix(firstFix);
    else firstSeen.set(fixKey, pointer);
  }
  return {
    identity: {
      schema: RENDERED_CHECKS_SCHEMA,
      rulesetHash: stableHashOf({ checks: RENDERED_CHECK_IDS, contrast: CONTRAST, bands: BREAKPOINT_BANDS, themes: THEME_BANDS, probe: CRAFT_PROBE_VERSION }),
      inputHash: stableHashOf(input),
      producer: { name: 'web-stylebook-mcp audit_rendered_checks', version: SERVER_VERSION },
    },
    locale, checks, targets, evidence, results, next: [...new Set(next)], limits: t.limits,
  };
}

export type RenderedChecksResult = ReturnType<typeof auditRenderedChecks>;

/** The text fallback: each target's verdicts, the findings that are not repeats, and each fix once. */
export function renderRenderedChecks(result: RenderedChecksResult): string {
  const t = say[result.locale];
  const lines = [`# ${t.heading} (${result.locale}) · input ${result.identity.inputHash.slice(7, 19)}`];
  const repeats = new Set([...result.targets.map((_, index) => pointerTo(result.targets, index)), ...result.checks].flatMap((to) => [t.same(to), t.sameFix(to)]));
  const fixes = new Set<string>();
  for (const target of result.targets) {
    lines.push(`## ${target.targetId} (${target.viewport.width}×${target.viewport.height}, ${target.band}${target.theme ? `, ${target.theme}` : ''}, probe ${target.probeVersion})`);
    const mine = result.results.filter((r) => r.targetId === target.targetId);
    for (const verdict of ['FIX_NOW', 'RISK', 'PASS', 'NOT_APPLICABLE', 'NOT_VERIFIED'] as const) {
      const ids = mine.filter((r) => r.verdict === verdict).map((r) => r.checkId);
      if (ids.length) lines.push(`${verdict}: ${ids.join(', ')}`);
    }
    for (const res of mine) {
      if ((res.verdict === 'FIX_NOW' || res.verdict === 'RISK') && !repeats.has(res.rationale)) lines.push(`- ${res.checkId}: ${res.rationale}`);
      if (res.remediation && !repeats.has(res.remediation)) fixes.add(`- ${res.checkId}: ${res.remediation}`);
    }
  }
  if (fixes.size) lines.push(`## ${t.fix}`, ...fixes);
  lines.push(...result.next.map((line) => `${t.next}: ${line}`), ...result.limits);
  return lines.join('\n');
}
