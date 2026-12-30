import { CRAFT_FOUNDATIONS } from '../foundations/craft.js';
import { L } from '../foundations/types.js';
import { text } from '../localization.js';
import type { Lang } from '../types.js';
import { CRAFT_CHECKS } from './checks.js';
import { CRAFT_BANDS, CRAFT_GUIDE_URI } from './evaluate.js';
import { CRAFT_PROBE_PLAYWRIGHT_URI, CRAFT_PROBE_URI, CRAFT_PROBE_VERSION } from './probe.js';

export const CRAFT_GUIDE_SCHEMA = 'webstylebook.craft-guide.v1';
export { CRAFT_GUIDE_URI };

const steps = [
  L('Render the page with its fonts loaded, at the widths it supports: at least a phone width (390px) and a wide one (1440px). Scroll to the end and back first, so content revealed on scroll is shown; the probe skips text it cannot see and says how much it skipped.',
    '글꼴을 불러온 상태로, 페이지가 지원하는 폭에서 렌더하세요. 휴대폰 폭(390px)과 넓은 폭(1440px)은 꼭 포함하세요. 먼저 끝까지 스크롤했다가 돌아와서 스크롤로 나타나는 내용을 띄우세요. probe는 보이지 않는 글자를 건너뛰고 건너뛴 양을 알려 줍니다.',
    'フォントを読み込んだ状態で、ページが対応する幅で描画します。スマートフォン幅(390px)と広い幅(1440px)は必ず含めます。先に最後までスクロールして戻り、スクロールで現れる内容を表示させます。probe は見えない文字を飛ばし、飛ばした量を示します。'),
  L(`Run the probe in the page and keep its JSON: Playwright \`await page.evaluate(source)\` with the text of ${CRAFT_PROBE_URI}, or a Playwright code file from ${CRAFT_PROBE_PLAYWRIGHT_URI}. From a shell: npx -y web-stylebook-mcp read ${CRAFT_PROBE_URI} > craft-probe.js.`,
    `페이지에서 probe를 실행하고 JSON을 보관하세요. Playwright에서는 ${CRAFT_PROBE_URI}의 내용을 \`await page.evaluate(source)\`로 실행하거나, ${CRAFT_PROBE_PLAYWRIGHT_URI}를 Playwright 코드 파일로 실행합니다. 셸에서는 npx -y web-stylebook-mcp read ${CRAFT_PROBE_URI} > craft-probe.js로 파일을 만듭니다.`,
    `ページで probe を実行し、JSON を保存します。Playwright では ${CRAFT_PROBE_URI} の内容を \`await page.evaluate(source)\` で実行するか、${CRAFT_PROBE_PLAYWRIGHT_URI} を Playwright のコードファイルとして実行します。シェルでは npx -y web-stylebook-mcp read ${CRAFT_PROBE_URI} > craft-probe.js でファイルを作ります。`),
  L('Pass the measurements to audit_rendered_craft with the page role and locale; for reference calibration, run the same probe on two or three reference pages at the same widths and pass them as reference.',
    '측정값을 페이지 역할, locale과 함께 audit_rendered_craft에 넘기세요. 참고 사이트로 맞출 때는 같은 폭에서 참고 페이지 두세 곳에 같은 probe를 실행해 reference로 넘기세요.',
    '測定値をページの役割、locale と一緒に audit_rendered_craft に渡します。参考サイトで合わせるときは、同じ幅で参考ページ二、三件に同じ probe を実行し、reference として渡します。'),
  L('Fix what it lists at the source, measure again at the same widths, then add "craft" to get_design_audit_plan includeGroups and submit its evidence and results.',
    '목록의 문제를 원인 코드에서 고치고 같은 폭에서 다시 재세요. 그다음 get_design_audit_plan의 includeGroups에 "craft"를 넣고 evidence와 results를 제출하세요.',
    '一覧の問題を原因のコードで直し、同じ幅で測り直します。その後 get_design_audit_plan の includeGroups に "craft" を含め、evidence と results を提出します。'),
];

const boundary = L(
  'The checks measure typographic and visual conventions on the rendered page. A PASS means a value sits inside its band, not that the page is beautiful: compare the page side by side with references and report the comparison as expert judgement.',
  '이 검사는 렌더한 화면에서 조판과 시각의 관례를 잽니다. PASS는 값이 기준 범위 안에 있다는 뜻이지 페이지가 아름답다는 뜻이 아닙니다. 참고 사이트와 나란히 비교하고, 그 비교는 전문가 판단으로 보고하세요.',
  'これらの検査は描画した画面で組版と視覚の慣例を測ります。PASS は値が基準範囲内にあるという意味で、ページが美しいという意味ではありません。参考サイトと並べて比較し、その比較は専門家の判断として報告します。');

/** The craft techniques, their checks and bands, and how to run the probe, in one language. */
export function craftGuide(locale: Lang) {
  return {
    schema: CRAFT_GUIDE_SCHEMA,
    locale,
    boundary: text(boundary, locale),
    foundations: CRAFT_FOUNDATIONS.map((entry) => ({
      id: entry.id, name: text(entry.name, locale), principle: text(entry.principle, locale), checks: entry.checks ?? [],
      resourceUri: `webstylebook://foundations/${entry.id}${locale === 'en' ? '' : `?locale=${locale}`}`,
    })),
    checks: CRAFT_CHECKS.map((check) => ({
      id: check.id, foundationId: check.foundationId, severity: check.severity, automation: check.automation,
      criterion: text(check.criterion, locale), fix: text(check.fix, locale),
    })),
    bands: CRAFT_BANDS,
    probe: { uri: CRAFT_PROBE_URI, playwrightUri: CRAFT_PROBE_PLAYWRIGHT_URI, version: CRAFT_PROBE_VERSION },
    steps: steps.map((step) => text(step, locale)),
    tool: 'audit_rendered_craft',
    auditGroup: 'craft',
  };
}
