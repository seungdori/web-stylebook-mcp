import { text } from '../localization.js';
import { L } from '../foundations/types.js';
import { UX_VERIFY_METHODS, type VerifyMethodClass } from '../audit/principle-verify.js';
import type { Lang, LocalizedText, UxPrinciple } from '../types.js';

/**
 * What an agent observes on a page, named so it can look up the UX laws and design principles that bear on it.
 * One table: the laws a symptom points to are listed here only, and the reverse lookup (law → symptoms) is derived.
 */
export const UX_SYMPTOMS = [
  'hidden-key-info', 'competing-emphasis', 'crowded-screen', 'ungrouped-content', 'inconsistent-look',
  'many-choices', 'small-targets', 'far-primary-action', 'long-form', 'strict-input', 'unclear-errors',
  'unnamed-controls', 'must-remember', 'hard-to-compare', 'hard-to-read', 'unfamiliar-pattern', 'lost-context', 'slow-feedback',
  'no-progress', 'weak-ending', 'power-user-friction', 'feature-sprawl', 'misleading-defaults', 'keyboard-gap',
  'looks-broken',
] as const;
export type UxSymptom = (typeof UX_SYMPTOMS)[number];

interface SymptomDef {
  label: LocalizedText;
  uxPrincipleIds: readonly string[];
  designPrincipleIds: readonly string[];
}

export const SYMPTOMS: Record<UxSymptom, SymptomDef> = {
  'hidden-key-info': {
    label: L('The information or action the task needs is hard to find or sits where people do not look.', '과업에 필요한 정보나 행동을 찾기 어렵거나, 사람들이 보지 않는 위치에 있습니다.', 'タスクに必要な情報や操作が見つけにくいか、見ない位置にあります。'),
    uxPrincipleIds: ['serial-position-effect', 'selective-attention', 'von-restorff-effect'],
    designPrincipleIds: ['core-task-first', 'opening-earns-its-frame', 'attention-budget'],
  },
  'competing-emphasis': {
    label: L('Several elements shout at once, so the one that matters does not stand out.', '여러 요소가 동시에 강조되어 정말 중요한 하나가 눈에 띄지 않습니다.', '複数の要素が同時に強調され、本当に重要なものが目立ちません。'),
    uxPrincipleIds: ['von-restorff-effect', 'selective-attention', 'hicks-law'],
    designPrincipleIds: ['attention-budget', 'contrast-before-scale', 'notifications-match-urgency'],
  },
  'crowded-screen': {
    label: L('The screen shows more than the task needs at once.', '화면이 과업에 필요한 것보다 많은 것을 한꺼번에 보여 줍니다.', '画面がタスクに必要な量より多くを一度に見せています。'),
    uxPrincipleIds: ['cognitive-load', 'occams-razor', 'chunking'],
    designPrincipleIds: ['task-aware-density', 'task-sized-composition', 'each-section-answers-a-new-question'],
  },
  'ungrouped-content': {
    label: L('Related items are apart, or unrelated items look like one group.', '관련된 항목이 떨어져 있거나, 관련 없는 항목이 한 묶음처럼 보입니다.', '関連する項目が離れているか、無関係な項目が一つのまとまりに見えます。'),
    uxPrincipleIds: ['law-of-proximity', 'law-of-common-region', 'law-of-uniform-connectedness', 'chunking'],
    designPrincipleIds: ['relational-spacing', 'depth-explains-structure'],
  },
  'inconsistent-look': {
    label: L('Things that work alike look different, or things that look alike work differently.', '같은 방식으로 동작하는 요소가 다르게 보이거나, 같아 보이는 요소가 다르게 동작합니다.', '同じ働きの要素が違って見えるか、同じに見える要素が違う働きをします。'),
    uxPrincipleIds: ['law-of-similarity', 'jakobs-law'],
    designPrincipleIds: ['role-based-color', 'iconography-has-a-job', 'redundant-state-signals'],
  },
  'many-choices': {
    label: L('One decision offers many options at the same level.', '한 번의 결정에 같은 수준의 선택지가 많습니다.', '一つの判断に同列の選択肢が多くあります。'),
    uxPrincipleIds: ['hicks-law', 'choice-overload'],
    designPrincipleIds: ['bounded-choice-system'],
  },
  'small-targets': {
    label: L('Controls are small or packed together, so they are easy to miss or mis-tap.', '컨트롤이 작거나 붙어 있어 놓치거나 잘못 누르기 쉽습니다.', 'コントロールが小さいか密集していて、押し損じや誤タップが起きやすいです。'),
    uxPrincipleIds: ['fitts-law'],
    designPrincipleIds: ['multi-input-operability'],
  },
  'far-primary-action': {
    label: L('The primary action is far from where the task happens.', '주요 행동이 과업이 일어나는 곳에서 멀리 있습니다.', '主要な操作がタスクの場所から離れています。'),
    uxPrincipleIds: ['fitts-law'],
    designPrincipleIds: ['core-task-first'],
  },
  'long-form': {
    label: L('A form asks for a lot at once, or asks for what the product could work out.', '폼이 한꺼번에 많은 것을 묻거나, 제품이 알아낼 수 있는 것을 묻습니다.', 'フォームが一度に多くを尋ねるか、製品側で分かることを尋ねます。'),
    uxPrincipleIds: ['teslers-law', 'cognitive-load', 'chunking', 'goal-gradient-effect', 'parkinsons-law'],
    designPrincipleIds: ['ask-only-what-people-know'],
  },
  'strict-input': {
    label: L('Input is rejected for its format (spaces, dashes, case) instead of being accepted.', '입력이 형식(공백, 하이픈, 대소문자) 때문에 거부됩니다.', '入力が形式(空白、ハイフン、大文字小文字)を理由に拒否されます。'),
    uxPrincipleIds: ['postels-law'],
    designPrincipleIds: ['ask-only-what-people-know', 'errors-say-how-to-fix'],
  },
  'unclear-errors': {
    label: L('An error does not say what went wrong or how to fix it, or is not tied to its field.', '오류가 무엇이 잘못됐고 어떻게 고치는지 말하지 않거나, 해당 필드와 연결되지 않습니다.', 'エラーが何が問題でどう直すかを示さないか、該当欄と結び付いていません。'),
    uxPrincipleIds: ['postels-law', 'cognitive-load'],
    designPrincipleIds: ['errors-say-how-to-fix', 'recoverable-actions', 'redundant-state-signals'],
  },
  'unnamed-controls': {
    label: L('A field or control has no name people or screen readers can use, or only a placeholder that disappears.', '필드나 컨트롤에 사람이나 화면 낭독기가 쓸 이름이 없거나, 입력하면 사라지는 placeholder만 있습니다.', '欄やコントロールに、人やスクリーンリーダーが使える名前がないか、入力すると消えるplaceholderしかありません。'),
    uxPrincipleIds: ['working-memory', 'cognitive-load'],
    designPrincipleIds: ['explicit-labels-and-semantics', 'labels-name-the-result'],
  },
  'must-remember': {
    label: L('People have to remember something from another step or screen to continue.', '계속하려면 다른 단계나 화면의 내용을 기억해야 합니다.', '続けるには別の手順や画面の内容を覚えている必要があります。'),
    uxPrincipleIds: ['working-memory', 'millers-law', 'cognitive-load'],
    designPrincipleIds: ['evidence-near-claim', 'navigation-preserves-context'],
  },
  'hard-to-compare': {
    label: L('Values people need to compare are not aligned, labelled or in one place.', '비교해야 하는 값이 정렬되지 않았거나, 라벨이 없거나, 한곳에 없습니다.', '比べる必要のある値が揃っていないか、ラベルがないか、一か所にありません。'),
    uxPrincipleIds: ['cognitive-load', 'working-memory'],
    designPrincipleIds: ['numbers-compare-at-a-glance', 'align-for-reading', 'charts-match-the-numbers'],
  },
  'hard-to-read': {
    label: L('Text is hard to read: low contrast, long lines, tight leading or too small.', '글을 읽기 어렵습니다: 대비가 낮거나, 줄이 길거나, 행간이 좁거나, 글자가 작습니다.', '文字が読みにくいです: コントラストが低い、行が長い、行間が狭い、または小さすぎます。'),
    uxPrincipleIds: ['cognitive-load', 'aesthetic-usability-effect'],
    designPrincipleIds: ['measure-and-leading', 'contrast-for-text-and-controls', 'deliberate-type-scale'],
  },
  'unfamiliar-pattern': {
    label: L('A common task works differently from what people know from other products.', '흔한 과업이 사람들이 다른 제품에서 익힌 방식과 다르게 동작합니다.', 'よくあるタスクが、他の製品で慣れた方法と違う動きをします。'),
    uxPrincipleIds: ['jakobs-law', 'mental-model'],
    designPrincipleIds: ['explicit-labels-and-semantics', 'labels-name-the-result'],
  },
  'lost-context': {
    label: L('Moving, opening or going back loses the place, the filter or the work in progress.', '이동하거나 열거나 뒤로 가면 위치, 필터, 작업 중인 내용이 사라집니다.', '移動、展開、戻る操作で、位置、絞り込み、作業中の内容が失われます。'),
    uxPrincipleIds: ['flow', 'zeigarnik-effect', 'working-memory'],
    designPrincipleIds: ['navigation-preserves-context'],
  },
  'slow-feedback': {
    label: L('An action gives no visible response quickly, so people repeat it or wait without knowing.', '행동에 대한 반응이 빨리 보이지 않아, 사람들이 다시 누르거나 모른 채 기다립니다.', '操作への反応がすぐ見えず、繰り返し押すか分からないまま待ちます。'),
    uxPrincipleIds: ['doherty-threshold'],
    designPrincipleIds: ['complete-state-model'],
  },
  'no-progress': {
    label: L('A multi-step task does not show where people are or how much is left.', '여러 단계 과업이 현재 위치나 남은 양을 보여 주지 않습니다.', '複数手順のタスクが、現在地や残りの量を示しません。'),
    uxPrincipleIds: ['goal-gradient-effect', 'zeigarnik-effect'],
    designPrincipleIds: ['complete-state-model'],
  },
  'weak-ending': {
    label: L('The end of the task (confirmation, empty or error state) is unclear or leaves people stuck.', '과업의 끝(확인, 빈 상태, 오류 상태)이 불분명하거나 사람들을 막다른 곳에 둡니다.', 'タスクの終わり(確認、空、エラー状態)が不明瞭か、行き詰まらせます。'),
    uxPrincipleIds: ['peak-end-rule', 'zeigarnik-effect'],
    designPrincipleIds: ['complete-state-model', 'recoverable-actions', 'search-avoids-dead-ends'],
  },
  'power-user-friction': {
    label: L('Frequent or expert use takes the same long path as first use.', '자주 쓰거나 익숙한 사람도 처음 쓰는 사람과 같은 긴 경로를 거칩니다.', '頻繁に使う人や熟練者も、初回と同じ長い経路を通ります。'),
    uxPrincipleIds: ['paradox-of-the-active-user', 'pareto-principle', 'flow'],
    designPrincipleIds: ['task-aware-density'],
  },
  'feature-sprawl': {
    label: L('Rarely used features take the same space and weight as the core task.', '드물게 쓰는 기능이 핵심 과업과 같은 공간과 비중을 차지합니다.', 'まれにしか使わない機能が、中心タスクと同じ場所と重みを占めます。'),
    uxPrincipleIds: ['occams-razor', 'pareto-principle'],
    designPrincipleIds: ['core-task-first', 'task-sized-composition'],
  },
  'misleading-defaults': {
    label: L('Defaults, framing or pre-checked options push a choice people may not want.', '기본값, 표현, 미리 선택된 옵션이 사람들이 원하지 않을 수 있는 선택으로 이끕니다.', '既定値、見せ方、事前選択が、望まないかもしれない選択へ誘導します。'),
    uxPrincipleIds: ['cognitive-bias'],
    designPrincipleIds: ['terms-shown-plainly', 'recoverable-actions'],
  },
  'keyboard-gap': {
    label: L('Something cannot be reached or seen with the keyboard, or focus jumps or disappears.', '키보드로 닿거나 볼 수 없는 것이 있거나, 포커스가 튀거나 사라집니다.', 'キーボードで届かない・見えない要素があるか、フォーカスが飛ぶか消えます。'),
    uxPrincipleIds: [],
    designPrincipleIds: ['multi-input-operability', 'redundant-state-signals'],
  },
  'looks-broken': {
    label: L('Broken images, overlaps or misalignment make the product look unfinished.', '깨진 이미지, 겹침, 어긋난 정렬 때문에 제품이 미완성처럼 보입니다.', '壊れた画像、重なり、ずれで、製品が未完成に見えます。'),
    uxPrincipleIds: ['aesthetic-usability-effect'],
    designPrincipleIds: ['resilient-imagery', 'deliberate-type-scale'],
  },
};

/** Where to look on a page, so exploration covers more than the first impression. */
export const EXPLORE_AREAS = ['first-view', 'hierarchy', 'navigation', 'input', 'states', 'narrow', 'keyboard', 'repetition'] as const;
export type ExploreArea = (typeof EXPLORE_AREAS)[number];

export const AREAS: Record<ExploreArea, { label: LocalizedText; how: LocalizedText; symptoms: readonly UxSymptom[] }> = {
  'first-view': {
    label: L('First view', '첫 화면', '最初の画面'),
    how: L('Open the page cold. Within five seconds, name the primary task and the control that starts it.', '페이지를 처음 보듯 여세요. 5초 안에 주된 과업과 그 과업을 시작하는 컨트롤을 말해 보세요.', '初めて見るつもりでページを開き、5秒以内に主なタスクとそれを始めるコントロールを挙げます。'),
    symptoms: ['hidden-key-info', 'competing-emphasis', 'crowded-screen', 'feature-sprawl'],
  },
  hierarchy: {
    label: L('Hierarchy and reading path', '정보 위계와 시선 흐름', '情報の階層と視線の流れ'),
    how: L('Follow the eye path from the heading to the primary action. Note what pulls attention away and what looks grouped.', '제목에서 주요 행동까지 시선 흐름을 따라가세요. 시선을 빼앗는 것과 묶여 보이는 것을 적으세요.', '見出しから主要な操作まで視線を追い、注意をそらすものとまとまって見えるものを記録します。'),
    symptoms: ['competing-emphasis', 'ungrouped-content', 'inconsistent-look', 'hard-to-read', 'hard-to-compare'],
  },
  navigation: {
    label: L('Navigation', '메뉴와 화면 이동', 'ナビゲーションと画面移動'),
    how: L('Move to another section and back. Check that the place, filters and work in progress survive.', '다른 영역으로 이동했다가 돌아오세요. 위치, 필터, 작업 중인 내용이 유지되는지 확인하세요.', '別の場所へ移動して戻り、位置、絞り込み、作業中の内容が保たれるか確認します。'),
    symptoms: ['many-choices', 'unfamiliar-pattern', 'lost-context', 'must-remember'],
  },
  input: {
    label: L('Input and actions', '입력과 행동', '入力と操作'),
    how: L('Complete the primary task with real data. Then submit it empty and with a wrong format, and read every message.', '실제 데이터로 주된 과업을 끝내세요. 그다음 빈 값과 틀린 형식으로 제출하고 모든 메시지를 읽으세요.', '実際のデータで主なタスクを終え、空欄と誤った形式でも送信して、すべてのメッセージを読みます。'),
    symptoms: ['small-targets', 'far-primary-action', 'long-form', 'strict-input', 'unclear-errors', 'unnamed-controls', 'many-choices', 'misleading-defaults'],
  },
  states: {
    label: L('Loading, empty, error and success states', '로딩·빈·오류·성공 상태', '読み込み・空・エラー・成功の状態'),
    how: L('Trigger loading (throttle the network), empty data, a failure and the success end. Check that each says what happened and what to do next.', '로딩(네트워크 속도 제한), 빈 데이터, 실패, 성공 끝 상태를 만드세요. 각 상태가 무슨 일이 있었고 다음에 무엇을 할지 말하는지 확인하세요.', '読み込み(回線を絞る)、空データ、失敗、成功の終わりを起こし、何が起きて次に何をするかを示すか確認します。'),
    symptoms: ['slow-feedback', 'unclear-errors', 'weak-ending', 'no-progress'],
  },
  narrow: {
    label: L('Narrow screens', '좁은 화면', '狭い画面'),
    how: L('Repeat the primary task at 320–390px wide and at 200% zoom, with touch if you can.', '너비 320~390px와 200% 확대에서 주된 과업을 다시 하세요. 가능하면 터치로 하세요.', '幅320〜390pxと200%拡大で主なタスクを繰り返します。可能ならタッチで行います。'),
    symptoms: ['small-targets', 'crowded-screen', 'hidden-key-info', 'far-primary-action'],
  },
  keyboard: {
    label: L('Keyboard and assistive tech', '키보드와 보조 기술', 'キーボードと支援技術'),
    how: L('Do the primary task with the keyboard only. Check that focus is always visible, in a sensible order and never trapped.', '키보드만으로 주된 과업을 하세요. 포커스가 항상 보이고, 순서가 자연스럽고, 갇히지 않는지 확인하세요.', 'キーボードだけで主なタスクを行い、フォーカスが常に見え、順序が自然で、閉じ込められないか確認します。'),
    symptoms: ['keyboard-gap', 'unnamed-controls', 'unclear-errors'],
  },
  repetition: {
    label: L('Repeated use', '반복 사용', '繰り返しの利用'),
    how: L('Do the task a second time as a returning user. Count steps and inputs that could be remembered, defaulted or skipped.', '다시 방문한 사람처럼 과업을 한 번 더 하세요. 기억하거나 기본값으로 두거나 건너뛸 수 있는 단계와 입력을 세세요.', '再訪した利用者としてタスクをもう一度行い、記憶・既定値・省略ができる手順と入力を数えます。'),
    symptoms: ['power-user-friction', 'must-remember', 'long-form', 'no-progress'],
  },
};

/** How much a finding blocks the task. P3 is visual finish: worth doing, but not a UX improvement on its own. */
export const UX_PRIORITIES = ['P0', 'P1', 'P2', 'P3'] as const;
export type UxPriority = (typeof UX_PRIORITIES)[number];
export const PRIORITIES: Record<UxPriority, LocalizedText> = {
  P0: L('The primary task cannot be completed, data can be lost, or a serious accessibility barrier blocks someone.', '주된 과업을 끝낼 수 없거나, 데이터가 사라질 수 있거나, 심각한 접근성 장벽이 누군가를 막습니다.', '主なタスクを完了できない、データが失われ得る、または深刻なアクセシビリティの障壁が誰かを妨げます。'),
  P1: L('People repeat mistakes, miss a key function, or take steps the task does not need.', '사람들이 같은 실수를 반복하거나, 핵심 기능을 찾지 못하거나, 필요 없는 단계를 거칩니다.', '同じ誤りを繰り返す、主要な機能を見落とす、または不要な手順を踏みます。'),
  P2: L('Hierarchy, grouping, readability or consistency slows the task down.', '위계, 묶음, 가독성, 일관성 문제가 과업을 느리게 합니다.', '階層、まとまり、読みやすさ、一貫性の問題がタスクを遅くします。'),
  P3: L('Visual finish only. Fix it if cheap, but do not report it as a UX improvement.', '시각적 완성도 문제입니다. 쉽게 고칠 수 있으면 고치되, UX 개선으로 보고하지 마세요.', '見た目の仕上げだけの問題です。手軽なら直しますが、UX改善としては報告しません。'),
};

export function symptomsFor(uxPrincipleId: string): UxSymptom[] {
  return UX_SYMPTOMS.filter((symptom) => SYMPTOMS[symptom].uxPrincipleIds.includes(uxPrincipleId));
}

export function localizeSymptom(symptom: UxSymptom, locale: Lang) {
  const def = SYMPTOMS[symptom];
  return { id: symptom, label: text(def.label, locale), uxPrincipleIds: [...def.uxPrincipleIds], designPrincipleIds: [...def.designPrincipleIds] };
}

export function localizeAreas(locale: Lang) {
  return EXPLORE_AREAS.map((id) => ({ id, label: text(AREAS[id].label, locale), how: text(AREAS[id].how, locale), symptoms: [...AREAS[id].symptoms] }));
}

export function localizePriorities(locale: Lang) {
  return UX_PRIORITIES.map((id) => ({ id, meaning: text(PRIORITIES[id], locale) }));
}

/**
 * How to look for a law on a real page, composed from the catalog so it stays in step with the website: the design
 * question to ask, the verify sentences an agent can run itself, the ones only participants or analytics answer, and the
 * caution that names when the law does not apply.
 */
export function inspectFor(principle: UxPrinciple, locale: Lang) {
  const classes: readonly VerifyMethodClass[] = UX_VERIFY_METHODS[principle.id] ?? [];
  const sentences = principle.verify.map((value, index) => ({ text: text(value, locale), method: classes[index] ?? 'review' }));
  return {
    ask: text(principle.designQuestion, locale),
    try: sentences.filter((item) => item.method !== 'participant'),
    needsResearch: sentences.filter((item) => item.method === 'participant').map((item) => item.text),
    notAProblemWhen: text(principle.caution, locale),
    symptoms: symptomsFor(principle.id),
  };
}
