import { L } from '../foundations/types.js';
import { text } from '../localization.js';
import type { CraftTheme } from '../craft/types.js';
import type { AuditApplicability, AuditAutomationLevel, AuditEvidenceType, AuditSeverity, Lang, LocalizedText } from '../types.js';

/**
 * The opt-in "themes" audit group: the page in its dark theme and in forced-colors mode (Windows contrast themes). The
 * host sets the render up (prefers-color-scheme: dark or the page's own theme switch; forced-colors: active), probe 4
 * records what the browser was asked for and what the page painted, and audit_rendered_checks answers the checks.
 * The evaluator counts a verdict only on a target of the theme the check names (src/audit/check-scope.ts).
 */
export const THEME_CHECK_IDS = ['theme-dark-text-contrast', 'theme-dark-color-scheme', 'theme-forced-colors-focus'] as const;
export type ThemeCheckId = (typeof THEME_CHECK_IDS)[number];
export const isThemeCheck = (id: string): id is ThemeCheckId => (THEME_CHECK_IDS as readonly string[]).includes(id);

/** A render is dark when at least this share of its painted area sits on a dark background (probe 4 theme.dark). */
export const THEME_BANDS = { darkShare: 0.5 } as const;

export type RenderedTheme = 'light' | 'dark' | 'high-contrast';

/**
 * The AuditTarget theme of a render. A render made with prefers-color-scheme: dark is a dark target even when the page
 * stayed light: that is how the page answers the dark preference, and the dark checks answer it NOT_APPLICABLE.
 */
export function renderedTheme(theme: CraftTheme): RenderedTheme {
  if (theme.forcedColors) return 'high-contrast';
  return theme.prefersDark || theme.dark >= THEME_BANDS.darkShare ? 'dark' : 'light';
}

/** The page painted its dark theme, rather than staying light under the dark preference. */
export const paintedDark = (theme: CraftTheme) => !theme.forcedColors && theme.dark >= THEME_BANDS.darkShare;

interface ThemeCheckDef {
  id: ThemeCheckId;
  severity: AuditSeverity;
  applicability: AuditApplicability;
  evidenceTypes: AuditEvidenceType[];
  automation: AuditAutomationLevel;
  criterion: LocalizedText;
  why: LocalizedText;
  fix: LocalizedText;
}

export const THEME_CHECKS: readonly ThemeCheckDef[] = [
  {
    id: 'theme-dark-text-contrast', severity: 'blocker', applicability: 'when-present', evidenceTypes: ['computed-style'], automation: 'automated',
    criterion: L("In the page's dark theme, text meets WCAG AA contrast against its background: 4.5:1, or 3:1 for large text.",
      '페이지의 다크 테마에서 글자가 배경에 대해 WCAG AA 대비를 지킵니다. 4.5:1이고, 큰 글자는 3:1입니다.',
      'ページのダークテーマで、文字が背景に対して WCAG AA のコントラストを満たします。4.5:1、大きな文字は 3:1 です。'),
    why: L('A dark theme often keeps colors picked for the light one: a gray that reads on white, or the browser\'s default link blue, almost disappears on a dark background.',
      '다크 테마는 밝은 테마에서 고른 색을 그대로 두는 일이 많습니다. 흰 바탕에서 읽히던 회색이나 브라우저 기본 링크 파랑은 어두운 바탕에서 거의 보이지 않습니다.',
      'ダークテーマは明るいテーマ用に選んだ色を残しがちです。白地で読めた灰色やブラウザー既定のリンクの青は、暗い背景ではほとんど見えません。'),
    fix: L('In the dark theme, give each listed text, links included, a color light enough for 4.5:1 on its background (3:1 for large text); the default link blue is for light pages.',
      '다크 테마에서 목록의 글자마다, 링크까지, 배경에 대해 4.5:1(큰 글자는 3:1)을 넘는 밝은 색을 주세요. 기본 링크 파랑은 밝은 페이지용입니다.',
      'ダークテーマで、リンクを含む一覧の文字ごとに、背景に対して 4.5:1(大きな文字は 3:1)を超える明るい色を指定してください。既定のリンクの青は明るいページ向けです。'),
  },
  {
    id: 'theme-dark-color-scheme', severity: 'minor', applicability: 'when-present', evidenceTypes: ['computed-style'], automation: 'automated',
    criterion: L("In the dark theme, the root element's color-scheme includes dark, so form fields, scrollbars and the browser's default colors turn dark with the page.",
      '다크 테마에서 루트 요소의 color-scheme에 dark가 들어 있어서, 입력 칸, 스크롤 막대, 브라우저 기본 색이 페이지와 함께 어두워집니다.',
      'ダークテーマで、ルート要素の color-scheme に dark が含まれ、入力欄・スクロールバー・ブラウザー既定の色がページと一緒に暗くなります。'),
    why: L('Without it the browser draws its own parts for a light page: white form fields and scrollbars, and dark-blue links on a dark background.',
      '이 값이 없으면 브라우저는 자기가 그리는 부분을 밝은 페이지에 맞춰 그립니다. 흰 입력 칸과 스크롤 막대, 어두운 바탕 위의 짙은 파랑 링크가 나옵니다.',
      'これがないと、ブラウザーは自分で描く部分を明るいページ向けに描きます。白い入力欄やスクロールバー、暗い背景の上の濃い青のリンクになります。'),
    fix: L('Use :root { color-scheme: light dark; } for a theme that follows the system setting, or color-scheme: dark on the root while a theme switch is on (html[data-theme="dark"]).',
      '시스템 설정을 따르는 테마는 :root { color-scheme: light dark; }를 쓰세요. 테마 전환 버튼이 있으면 켜진 동안 루트에 color-scheme: dark를 주세요(html[data-theme="dark"]).',
      'システム設定に従うテーマは :root { color-scheme: light dark; } を使ってください。テーマの切り替えがあれば、オンの間ルートに color-scheme: dark を指定します(html[data-theme="dark"])。'),
  },
  {
    id: 'theme-forced-colors-focus', severity: 'blocker', applicability: 'always', evidenceTypes: ['interaction', 'screenshot'], automation: 'assisted',
    criterion: L('In forced-colors mode (Windows contrast themes), every control still shows where keyboard focus is.',
      '강제 색상 모드(Windows 대비 테마)에서도 모든 컨트롤이 키보드 focus 위치를 보여 줍니다.',
      '強制カラーモード(Windows のコントラストテーマ)でも、すべてのコントロールがキーボードフォーカスの位置を示します。'),
    why: L('Forced colors remove box-shadow and replace background colors, so a focus ring drawn only with them disappears for the people who need it most (WCAG 2.4.7).',
      '강제 색상 모드는 box-shadow를 지우고 배경색을 바꿉니다. 그래서 이것만으로 그린 focus 링은 가장 필요한 사람의 화면에서 사라집니다(WCAG 2.4.7).',
      '強制カラーモードは box-shadow を消し、背景色を置き換えます。そのため、それだけで描いたフォーカスリングは、最も必要とする人の画面から消えます(WCAG 2.4.7)。'),
    fix: L('Draw focus with an outline, which forced colors keep: add outline: 2px solid transparent beside a box-shadow ring, and forced colors paint it in a system color.',
      '강제 색상 모드가 남기는 outline으로 focus를 그리세요. box-shadow 링 옆에 outline: 2px solid transparent를 더하면 강제 색상 모드가 시스템 색으로 칠합니다.',
      '強制カラーモードが残す outline でフォーカスを描いてください。box-shadow のリングに outline: 2px solid transparent を加えると、強制カラーモードがシステム色で塗ります。'),
  },
];

/** Audit-plan checks for the themes group. */
export function themeChecks(locale: Lang) {
  return THEME_CHECKS.map((check) => ({
    id: check.id, severity: check.severity, applicability: check.applicability, evidenceTypes: [...check.evidenceTypes],
    automation: check.automation, criterion: text(check.criterion, locale), why: text(check.why, locale), remediation: text(check.fix, locale),
  }));
}

export function themeFix(id: ThemeCheckId, locale: Lang): string {
  return text(THEME_CHECKS.find((check) => check.id === id)!.fix, locale);
}
