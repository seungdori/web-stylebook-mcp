import type { Lang } from '../types.js';

// Stable codes remain machine-readable; the human's remaining-work list follows the output locale.
const actions = {
  context: ['실제 사용자 과업과 비교 대상 조건을 context에 기록해 개선 계획을 다시 받으세요.', '実際の利用者タスクと対象条件をcontextに記録して改善計画を取得してください。'],
  plan: ['원래 대상 범위를 보존하고 정확한 계획 입력의 workflow.planHash를 사용하세요.', '元の対象範囲を保ち、正確な計画入力のworkflow.planHashを使ってください。'],
  identity: ['대상·캡처·변경·검사 ID와 참조를 확인하고 중복이나 다른 대상의 참조를 바로잡으세요.', '対象・画像・変更・検査のIDと参照を確認し、重複や別対象の参照を修正してください。'],
  knowledge: ['실제 디자인 원론을 조회하고 관찰한 문제와 조건에 맞는 수정법을 연결하세요.', '実際のデザイン知識を取得し、観察した問題と条件に合う修正を結び付けてください。'],
  implement: ['실제 소스를 수정하고 변경 파일과 diff를 저장하세요. 제안이나 가상 이미지는 구현 증거가 아닙니다. 접근할 수 없다면 작업을 막는 구체적인 문제를 보고하세요.', '実ソースを修正し、変更ファイルと差分を保存してください。提案や仮画像は実装証拠ではありません。アクセス不可なら作業を妨げる具体的な問題を報告してください。'],
  outcome: ['이 대상에 영향을 준 모든 변경과 실제 관찰 결과를 보고하세요. 확인하지 못한 항목은 미검증으로 남기세요.', 'この対象に影響する全変更と実際の観察結果を報告し、未確認事項は未検証として残してください。'],
  repair: ['실패하거나 퇴행한 변경을 고치거나 되돌린 뒤 해당 대상을 다시 캡처하고 검증하세요.', '失敗・退行した変更を修復または戻してから、対象を再記録・再検証してください。'],
  capture: ['불변의 수정 전 원본과 실제 수정 후 화면을 각각 확보하세요. 원본이 없다면 버전 관리에서 분리 복구하고, 수정 후 이미지를 원본처럼 꾸미지 마세요.', '変更前の不変原本と実際の変更後画面を別々に保存してください。原本がなければ版管理から分離復元し、変更後画像を原本と偽らないでください。'],
  captureIdentity: ['경로·비교 조건·소스가 다르면 별도의 불변 스크린샷을 확보하세요. 같은 페이지의 여러 영역에서 이미지를 공유하려면 이 식별 정보가 같아야 합니다.', '経路・比較条件・ソースが異なる場合は別の不変画像を保存してください。同じページの複数領域で画像を共有する場合も識別情報の一致が必要です。'],
  conditions: ['화면 크기·테마·언어·상태·입력 데이터와 시각·스크롤 기준점·확대율·배율을 기록 조건에 맞추고 다시 캡처하세요.', '画面寸法・テーマ・言語・状態・入力データと時刻・スクロール基準・ズーム・倍率を記録条件に合わせて再撮影してください。'],
  fonts: ['의도한 폰트 로딩이 끝난 뒤 다시 캡처하세요. 대체 폰트와 정상 폰트를 전후 차이로 비교하지 마세요.', '意図したフォントの読込後に再撮影してください。代替フォントと本来のフォントを前後差として比較しないでください。'],
  source: ['원본과 수정된 소스·빌드 식별자를 구분하세요. 커밋하지 않은 수정은 diff나 내용 해시로 기록하세요.', '原本と編集済みソース・ビルドを区別し、未コミット変更は差分や内容ハッシュで記録してください。'],
  checks: ['계획 조건에 맞고 폰트 로딩이 끝난 수정 후 화면에서 검사를 수행하고 조작 단계·결과 증거를 저장하세요. 시각·보존 검사는 결과에 연결한 전후 캡처를 모두 참조해야 합니다. 근거 없는 통과 판정은 미검증입니다.', '計画条件と一致しフォント読込済みの変更後画面で検査し、操作手順と結果証拠を保存してください。視覚・保存検査は結果の前後両画像を参照します。根拠のない合格は未検証です。'],
  applicable: ['정적 UI에서도 시각 비교·내용 보존·관련 접근성 검사는 수행하세요.', '静的UIでも視覚比較・内容保存・関連アクセシビリティ検査は実行してください。'],
  method: ['동작과 접근성은 브라우저에서 조작하거나 참여자로 관찰하고, 시각은 캡처로 비교한 뒤 다시 기록하세요. 정적 검사나 검토만으로는 보여 주지 못합니다.', '操作とアクセシビリティはブラウザでの操作か参加者の観察で、視覚は画像比較で確認し直して記録してください。静的検査やレビューだけでは示せません。'],
  claim: ['관찰한 과업의 문제를 밝히거나, 스타일 선호뿐인 변경은 변화 없음으로 보고하세요.', '観察したタスク上の問題を示すか、スタイルの好みだけの変更は変化なしとして報告してください。'],
  criterion: ['어떤 조건에서 무엇이 바뀌면 개선인지 성공 기준을 적고 그 기준을 확인하세요.', 'どの条件で何が変われば改善かという成功条件を書き、その条件を確認してください。'],
  reassess: ['수정법과 증거를 다시 판단하세요. 개선을 확인하지 못한 불필요한 변경은 고치거나 되돌리고 개선 효과를 꾸며내지 마세요.', '修正方法と証拠を再評価してください。改善を確認できない不要な変更は修復または戻し、効果を捏造しないでください。'],
  findingPrinciple: ['get_ux_principle_plan이나 get_design_principle_plan이 돌려준 원칙 ID를 쓰세요.', 'get_ux_principle_planかget_design_principle_planが返した原則IDを使ってください。'],
  findingFix: ['이 발견 항목을 고친 구현 변경을 연결하거나, 이유와 함께 deferred나 kept로 표시하세요.', 'この発見事項を直した実装変更を結び付けるか、理由を付けてdeferredかkeptにしてください。'],
  findingRecheck: ['수정한 페이지에서 이 항목을 찾은 관찰을 다시 하고 검사로 기록한 뒤, 그 검사 ID를 recheckIds에 넣으세요.', '修正後のページで、この事項を見つけた観察をもう一度行って検査として記録し、その検査IDをrecheckIdsに入れてください。'],
  findingReason: ['여기서 문제가 아닌 이유(kept)나 미룬 이유(deferred)를 적으세요.', 'ここで問題でない理由(kept)か、後回しにする理由(deferred)を書いてください。'],
  findingBlocker: ['P0과 P1 발견 항목은 이번에 고치세요. 페이지 밖의 문제가 막으면 그 문제를 reason에 적고 needs-work로 보고하세요. 열린 P0·P1 발견 항목이 있으면 완료할 수 없습니다.', 'P0とP1の発見事項は今回直してください。ページ外の問題で直せない場合は、その問題を reason に書き、needs-work として報告してください。未解決の P0・P1 の発見事項があると完了できません。'],
  findingUnverified: ['페이지에서 발견 항목을 확인하거나 빼세요. 확인하지 않은 신호는 발견 항목이 아닙니다.', 'ページで発見事項を確認するか、外してください。確認していないシグナルは発見事項ではありません。'],
  finishOnly: ['시각적 완성도 작업은 목록에 두고 대상을 변화 없음으로 보고하거나, 수정이 없앤 과업의 문제를 기록하세요.', '見た目の仕上げ作業は一覧に残して対象を変更なしと報告するか、修正で取り除いたタスクの問題を記録してください。'],
  exploreReason: ['이 영역을 살펴보거나, 살펴볼 수 없었던 이유를 적으세요.', 'この領域を確認するか、確認できなかった理由を書いてください。'],
} as const;

const codeAction: Record<string, keyof typeof actions> = {
  CONTEXT_REQUIRED: 'context', PLAN_MISMATCH: 'plan', DUPLICATE_ID: 'identity', UNKNOWN_TARGET: 'identity',
  UNKNOWN_FOUNDATION: 'knowledge', PROPOSAL_ONLY: 'implement', IMPLEMENTATION_EVIDENCE_MISSING: 'implement',
  OUTCOME_MISSING: 'outcome', CHANGE_TARGET_MISMATCH: 'identity', CHANGE_UNREPORTED: 'outcome',
  IMPROVEMENT_WITHOUT_IMPLEMENTATION: 'implement', REGRESSION: 'repair', OUTCOME_UNVERIFIED: 'checks',
  CAPTURE_MISSING: 'capture', CAPTURE_TARGET_MISMATCH: 'identity', CONDITIONS_MISMATCH: 'conditions',
  FONTS_NOT_READY: 'fonts', REUSED_SCREENSHOT: 'capture', SOURCE_NOT_DISTINGUISHED: 'source',
  CAPTURE_ARTIFACT_CONFLICT: 'captureIdentity',
  CHECK_CAPTURE_MISMATCH: 'identity', CHECK_EVIDENCE_MISSING: 'checks', CHECK_NOT_SKIPPABLE: 'applicable',
  CHECK_FAILED: 'repair', CHECK_UNVERIFIED: 'checks', CHECK_MISSING: 'checks', NO_VERIFIED_IMPROVEMENT: 'reassess',
  CHECK_METHOD_INSUFFICIENT: 'method', STYLE_PREFERENCE_NOT_IMPROVEMENT: 'claim', SUCCESS_CRITERION_MISSING: 'criterion',
  FINDING_UNKNOWN_PRINCIPLE: 'findingPrinciple', FINDING_FIX_MISSING: 'findingFix', FINDING_RECHECK_MISSING: 'findingRecheck',
  FINDING_REASON_MISSING: 'findingReason', FINDING_BLOCKER_OPEN: 'findingBlocker', FINDING_UNVERIFIED: 'findingUnverified',
  IMPROVEMENT_FROM_FINISH_ONLY: 'finishOnly', EXPLORATION_REASON_MISSING: 'exploreReason',
};

export function localizeImprovementAction(code: string, fallback: string, locale: Lang): string {
  const key = codeAction[code];
  return locale === 'en' || !key ? fallback : actions[key][locale === 'ko' ? 0 : 1];
}
