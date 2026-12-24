import { stableHashOf } from '../catalog/stable-hash.js';
import { text } from '../localization.js';
import { L } from '../foundations/types.js';
import { CRAFT_PROBE_URI, CRAFT_PROBE_PLAYWRIGHT_URI, CRAFT_PROBE_VERSION } from '../craft/probe.js';
import type { CraftMeasurement } from '../craft/types.js';
import type { Lang, LocalizedText, UxSurface } from '../types.js';
import { SYMPTOMS, type ExploreArea, type UxPriority, type UxSymptom } from './explore.js';
import type { UxForm, UxMeasurement } from './types.js';

/**
 * audit_rendered_ux: judges measurement.ux from the craft probe. Every signal is a candidate found by measurement, not a
 * verdict: it names the symptom, the laws that bear on it, and the walkthrough action that confirms it on the page.
 */
export const UX_AUDIT_SCHEMA = 'webstylebook.ux-audit.v1';
export const UX_LIMITS = { measurements: 2 } as const;
/** The whole MCP tool result (structured content plus text) stays under this, like the other audit tools. */
export const UX_AUDIT_BUDGET_BYTES = 16 * 1024;

/** Bands, each with its source: WCAG 2.5.8 for target size; the rest are review thresholds, not standards. */
export const UX_BANDS = {
  targetPx: 24,
  touchPx: 44,
  narrowViewport: 600,
  maxOptions: 7,
  maxNavItems: 7,
  maxSelectOptions: 30,
  maxEmphasized: 2,
  maxUngroupedFields: 8,
} as const;

export const UX_SIGNALS = [
  'target-size', 'choice-count', 'emphasis-count', 'field-names', 'form-length', 'input-types', 'autocomplete',
  'error-link', 'error-wording',
] as const;
export type UxSignalId = (typeof UX_SIGNALS)[number];

export class UxAuditError extends Error {
  constructor(message: string) { super(message); this.name = 'UxAuditError'; }
}

export interface AuditRenderedUxInput {
  measurements: CraftMeasurement[];
  surface?: UxSurface;
  locale?: Lang;
}

interface Hit { count: number; evidence: string; samples: string[]; priority: UxPriority }

const say: Record<Lang, {
  heading: string; candidates: string; none: string; clean: string; next: string;
  confirm: Record<UxSignalId, string>;
  evidence: {
    targets: (n: number, w: number, touch: number) => string;
    choices: (parts: string[]) => string;
    emphasis: (n: number, labels: string) => string;
    names: (unlabeled: number, placeholder: number) => string;
    formLength: (fields: number, required: number) => string;
    types: (n: number, kinds: string) => string;
    autocomplete: (n: number, kinds: string) => string;
    errorLink: (n: number) => string;
    errorWording: (texts: string) => string;
  };
  notMeasured: Record<'errors' | 'keyboard' | 'timing' | 'progress' | 'states', string>;
}> = {
  en: {
    heading: 'UX signals on the rendered page',
    candidates: 'Candidates found by measurement. Confirm each with its action on the page before you record it as a finding; a signal you cannot confirm is not a finding.',
    none: 'No measured signal crossed its band. The walkthrough still has to cover the areas the probe cannot see.',
    clean: 'Measured with no hit',
    next: 'Then call get_ux_principle_plan with these symptoms to see how to look for each law and when it does not apply.',
    confirm: {
      'target-size': 'Tap or click each listed control at the narrow viewport, with touch if you can. Note misses and wrong neighbours.',
      'choice-count': 'Make the listed decision as a first-time user. Check whether options can be grouped, defaulted or narrowed by a filter first.',
      'emphasis-count': 'Look at the first view for five seconds. Name the one action the page wants; if you cannot, the emphasis competes.',
      'field-names': 'Read each listed field with a screen reader, and type into it: check its name stays visible and is announced.',
      'form-length': 'Fill the form with real data. Mark each field the product could infer, default or ask later.',
      'input-types': 'Focus each listed field on a phone: check the keyboard matches the content and the input is accepted in common formats.',
      'autocomplete': 'Fill the form with browser autofill. Check each listed field fills correctly.',
      'error-link': 'Submit with a wrong value. Check each error is next to its field, says how to fix it, and is announced.',
      'error-wording': 'Trigger each listed error. Check it says what went wrong and how to fix it, in the field\'s terms.',
    },
    evidence: {
      targets: (n, w, touch) => `${n} target(s) under 24×24 px with less than 24px clear space at ${w}px${touch ? `; ${touch} under 44×44 px (touch)` : ''}`,
      choices: (parts) => `Decisions with many options: ${parts.join('; ')}`,
      emphasis: (n, labels) => `${n} filled high-contrast actions in the first view: ${labels}`,
      names: (unlabeled, placeholder) => `${unlabeled} field(s) with no name, ${placeholder} named only by a placeholder`,
      formLength: (fields, required) => `${fields} fields (${required} required) in one form with no fieldsets or headings`,
      types: (n, kinds) => `${n} plain text field(s) that hold ${kinds}`,
      autocomplete: (n, kinds) => `${n} personal-data field(s) without an autocomplete token: ${kinds}`,
      errorLink: (n) => `${n} invalid field(s) whose error is missing or not tied with aria-describedby or aria-errormessage`,
      errorWording: (texts) => `Errors that do not say how to fix: ${texts}`,
    },
    notMeasured: {
      errors: 'No error was visible when measured. Submit the form empty and with a wrong format, then measure again.',
      keyboard: 'Focus order, focus visibility and traps: do the primary task with the keyboard only.',
      timing: 'Response time and loading feedback: trigger the primary action on a throttled network.',
      progress: 'If this is one step of several, check that the page shows where people are and what is left.',
      states: 'Empty, error and success states: trigger each and check what it says next.',
    },
  },
  ko: {
    heading: '렌더된 페이지의 UX 신호',
    candidates: '측정으로 찾은 후보입니다. 발견 항목으로 기록하기 전에 각 후보를 페이지에서 해당 행동으로 확인하세요. 확인하지 못한 신호는 발견 항목이 아닙니다.',
    none: '기준을 넘은 측정 신호가 없습니다. 측정 스크립트가 볼 수 없는 영역은 여전히 직접 살펴봐야 합니다.',
    clean: '측정했고 걸린 것 없음',
    next: '그다음 이 증상으로 get_ux_principle_plan을 호출해, 법칙마다 찾는 방법과 적용하지 않는 경우를 확인하세요.',
    confirm: {
      'target-size': '좁은 화면에서 나열된 컨트롤을 하나씩 누르세요. 가능하면 터치로 하세요. 빗나가거나 옆 요소가 눌리는지 적으세요.',
      'choice-count': '처음 쓰는 사람처럼 나열된 결정을 내려 보세요. 선택지를 묶거나, 기본값을 두거나, 먼저 거를 수 있는지 확인하세요.',
      'emphasis-count': '첫 화면을 5초 동안 보세요. 페이지가 원하는 행동 하나를 말할 수 없으면 강조가 서로 경쟁하는 것입니다.',
      'field-names': '나열된 필드를 화면 낭독기로 읽고 직접 입력해 보세요. 이름이 계속 보이고 낭독되는지 확인하세요.',
      'form-length': '실제 데이터로 폼을 채우세요. 제품이 알아내거나, 기본값으로 두거나, 나중에 물을 수 있는 필드를 표시하세요.',
      'input-types': '휴대폰에서 나열된 필드에 포커스를 두세요. 키보드가 내용에 맞는지, 흔한 형식의 입력을 받아들이는지 확인하세요.',
      'autocomplete': '브라우저 자동 완성으로 폼을 채우세요. 나열된 필드가 올바르게 채워지는지 확인하세요.',
      'error-link': '틀린 값으로 제출하세요. 각 오류가 해당 필드 옆에 있고, 고치는 방법을 말하고, 낭독되는지 확인하세요.',
      'error-wording': '나열된 오류를 일으키세요. 무엇이 잘못됐고 어떻게 고치는지를 필드의 말로 설명하는지 확인하세요.',
    },
    evidence: {
      targets: (n, w, touch) => `${w}px에서 24×24px보다 작고 주변 여백도 24px보다 좁은 대상 ${n}개${touch ? `; 44×44px보다 작은 대상 ${touch}개(터치)` : ''}`,
      choices: (parts) => `선택지가 많은 결정: ${parts.join('; ')}`,
      emphasis: (n, labels) => `첫 화면에서 채워진 고대비 행동 ${n}개: ${labels}`,
      names: (unlabeled, placeholder) => `이름이 없는 필드 ${unlabeled}개, placeholder로만 이름이 있는 필드 ${placeholder}개`,
      formLength: (fields, required) => `fieldset이나 제목 없이 한 폼에 필드 ${fields}개(필수 ${required}개)`,
      types: (n, kinds) => `${kinds} 값을 담는 일반 텍스트 필드 ${n}개`,
      autocomplete: (n, kinds) => `autocomplete 토큰이 없는 개인정보 필드 ${n}개: ${kinds}`,
      errorLink: (n) => `오류가 없거나 aria-describedby, aria-errormessage로 연결되지 않은 오류 필드 ${n}개`,
      errorWording: (texts) => `고치는 방법을 말하지 않는 오류: ${texts}`,
    },
    notMeasured: {
      errors: '측정할 때 보이는 오류가 없었습니다. 폼을 빈 값과 틀린 형식으로 제출한 뒤 다시 측정하세요.',
      keyboard: '포커스 순서, 포커스 표시, 포커스 갇힘: 키보드만으로 주된 과업을 하세요.',
      timing: '응답 시간과 로딩 피드백: 네트워크 속도를 제한하고 주요 행동을 실행하세요.',
      progress: '여러 단계 중 한 단계라면, 현재 위치와 남은 단계를 보여 주는지 확인하세요.',
      states: '빈 상태, 오류 상태, 성공 상태: 각각을 일으키고 다음에 무엇을 하라고 말하는지 확인하세요.',
    },
  },
  ja: {
    heading: '描画されたページのUXシグナル',
    candidates: '測定で見つけた候補です。発見事項として記録する前に、各候補をページ上の操作で確認してください。確認できないシグナルは発見事項ではありません。',
    none: '基準を超えた測定シグナルはありません。測定スクリプトが見られない領域は、引き続き実際に確認してください。',
    clean: '測定して該当なし',
    next: '次にこれらの症状でget_ux_principle_planを呼び、法則ごとの確認方法と当てはまらない場合を確認してください。',
    confirm: {
      'target-size': '狭い画面で一覧のコントロールを一つずつ押します。可能ならタッチで行い、押し損じや隣の誤操作を記録します。',
      'choice-count': '初めての利用者として一覧の判断をします。選択肢をまとめる、既定値を置く、先に絞り込めるかを確認します。',
      'emphasis-count': '最初の画面を5秒見ます。ページが求める操作を一つ挙げられなければ、強調が競合しています。',
      'field-names': '一覧の欄をスクリーンリーダーで読み、実際に入力します。名前が見え続け、読み上げられるか確認します。',
      'form-length': '実際のデータでフォームを埋め、製品側で推定・既定値・後回しにできる欄に印を付けます。',
      'input-types': 'スマートフォンで一覧の欄にフォーカスし、キーボードが内容に合うか、一般的な形式を受け付けるか確認します。',
      'autocomplete': 'ブラウザの自動入力でフォームを埋め、一覧の欄が正しく入るか確認します。',
      'error-link': '誤った値で送信し、各エラーが該当欄の近くにあり、直し方を示し、読み上げられるか確認します。',
      'error-wording': '一覧のエラーを起こし、何が問題でどう直すかを欄の言葉で示すか確認します。',
    },
    evidence: {
      targets: (n, w, touch) => `${w}pxで24×24pxより小さく、周囲の余白も24px未満の対象${n}個${touch ? `。44×44px未満(タッチ)は${touch}個` : ''}`,
      choices: (parts) => `選択肢の多い判断: ${parts.join('; ')}`,
      emphasis: (n, labels) => `最初の画面で塗りつぶした高コントラストの操作${n}個: ${labels}`,
      names: (unlabeled, placeholder) => `名前のない欄${unlabeled}個、placeholderだけで名前がある欄${placeholder}個`,
      formLength: (fields, required) => `fieldsetや見出しのない一つのフォームに欄${fields}個(必須${required}個)`,
      types: (n, kinds) => `${kinds}を入れる通常のテキスト欄${n}個`,
      autocomplete: (n, kinds) => `autocompleteトークンのない個人情報欄${n}個: ${kinds}`,
      errorLink: (n) => `エラーがないか、aria-describedbyやaria-errormessageで結ばれていないエラー欄${n}個`,
      errorWording: (texts) => `直し方を示さないエラー: ${texts}`,
    },
    notMeasured: {
      errors: '測定時に見えるエラーはありませんでした。フォームを空欄と誤った形式で送信してから、もう一度測定してください。',
      keyboard: 'フォーカス順、フォーカス表示、閉じ込め: キーボードだけで主なタスクを行います。',
      timing: '応答時間と読み込みの反応: 回線を絞って主要な操作を実行します。',
      progress: '複数手順の一つなら、現在地と残りを示しているか確認します。',
      states: '空、エラー、成功の状態: それぞれを起こし、次に何をするよう示すか確認します。',
    },
  },
};

const SIGNAL_SYMPTOM: Record<UxSignalId, UxSymptom> = {
  'target-size': 'small-targets',
  'choice-count': 'many-choices',
  'emphasis-count': 'competing-emphasis',
  'field-names': 'unnamed-controls',
  'form-length': 'long-form',
  'input-types': 'strict-input',
  'autocomplete': 'long-form',
  'error-link': 'unclear-errors',
  'error-wording': 'unclear-errors',
};

const NOT_MEASURED_AREA: Record<keyof (typeof say)['en']['notMeasured'], ExploreArea> = {
  errors: 'input', keyboard: 'keyboard', timing: 'states', progress: 'repetition', states: 'states',
};

/** Error text that names no cause and no fix: "Invalid input", "Error", "잘못된 입력입니다", "入力が無効です". */
const GENERIC_ERROR = [
  /^(error|invalid|invalid (input|value|entry|format|data)|wrong (input|value)|something went wrong|not valid|this (field|value) is (invalid|not valid)|failed|an error (has )?occurred)[.!]?$/i,
  /^(오류|에러|잘못된 (입력|값|형식)(입니다)?|입력 (오류|에러)(입니다)?|유효하지 않(은 (값|입력)(입니다)?|습니다)|올바르지 않(은 (값|입력)(입니다)?|습니다)|실패(했습니다)?|오류가 발생했습니다)[.!]?$/,
  /^(エラー|無効(な(入力|値))?(です)?|入力(が無効です|エラー)|不正な(入力|値)(です)?|正しくありません|失敗しました|エラーが発生しました)[。!]?$/,
];
/** "Email: Invalid input" → "Invalid input": a field name before a colon does not explain the error. */
const isGenericError = (value: string) => {
  const core = value.trim().replace(/^[^:：]{1,30}[:：]\s*/, '');
  return GENERIC_ERROR.some((pattern) => pattern.test(core));
};

const list = (values: string[], n = 3) => values.slice(0, n).join(', ') + (values.length > n ? ` (+${values.length - n})` : '');

function signalsOf(ux: UxMeasurement, width: number, locale: Lang): Map<UxSignalId, Hit> {
  const t = say[locale].evidence;
  const hits = new Map<UxSignalId, Hit>();
  const narrow = width < UX_BANDS.narrowViewport;
  if (ux.targets.under24 > 0) {
    hits.set('target-size', {
      count: ux.targets.under24, priority: narrow ? 'P1' : 'P2',
      evidence: t.targets(ux.targets.under24, width, narrow ? ux.targets.under44 : 0),
      samples: ux.targets.samples.map((s) => `${s.label || s.sel} (${s.w}×${s.h})`),
    });
  }
  const many = ux.choices.filter((c) => c.count > (c.kind === 'select' ? UX_BANDS.maxSelectOptions : c.kind === 'nav' ? UX_BANDS.maxNavItems : UX_BANDS.maxOptions));
  if (many.length) {
    hits.set('choice-count', {
      count: many.length, priority: 'P2',
      evidence: t.choices(many.slice(0, 3).map((c) => `${c.kind} ${c.label ? `"${c.label}" ` : ''}${c.count}`)),
      samples: many.map((c) => c.sel),
    });
  }
  if (ux.firstView.emphasized.length > UX_BANDS.maxEmphasized) {
    hits.set('emphasis-count', {
      count: ux.firstView.emphasized.length, priority: 'P2',
      evidence: t.emphasis(ux.firstView.emphasized.length, list(ux.firstView.emphasized.map((e) => `"${e.label}"`))),
      samples: ux.firstView.emphasized.map((e) => e.sel),
    });
  }
  const sum = (pick: (form: UxForm) => number) => ux.forms.reduce((total, form) => total + pick(form), 0);
  const unlabeled = sum((f) => f.counts.unlabeled), placeholder = sum((f) => f.counts.placeholderOnly);
  if (unlabeled + placeholder > 0) {
    hits.set('field-names', {
      count: unlabeled + placeholder, priority: unlabeled ? 'P0' : 'P1',
      evidence: t.names(unlabeled, placeholder),
      samples: ux.forms.flatMap((f) => [...f.unlabeled.map((u) => u.sel), ...f.placeholderOnly.map((p) => `${p.sel} "${p.placeholder}"`)]),
    });
  }
  const long = ux.forms.filter((f) => f.fields > UX_BANDS.maxUngroupedFields && f.groups === 0);
  if (long.length) {
    hits.set('form-length', { count: long[0]!.fields, priority: 'P2', evidence: t.formLength(long[0]!.fields, long[0]!.required), samples: long.map((f) => f.sel) });
  }
  const mismatched = ux.forms.flatMap((f) => f.typeMismatch);
  const mismatchCount = sum((f) => f.counts.typeMismatch);
  if (mismatchCount) {
    hits.set('input-types', { count: mismatchCount, priority: 'P2', evidence: t.types(mismatchCount, [...new Set(mismatched.map((m) => m.expected))].join(', ')), samples: mismatched.map((m) => m.sel) });
  }
  const noAuto = ux.forms.flatMap((f) => f.noAutocomplete);
  const noAutoCount = sum((f) => f.counts.noAutocomplete);
  if (noAutoCount) {
    hits.set('autocomplete', { count: noAutoCount, priority: 'P2', evidence: t.autocomplete(noAutoCount, [...new Set(noAuto.map((m) => m.field))].join(', ')), samples: noAuto.map((m) => m.sel) });
  }
  const unexplained = ux.forms.flatMap((f) => f.invalidUnexplained);
  const unexplainedCount = sum((f) => f.counts.invalidUnexplained);
  if (unexplainedCount) {
    hits.set('error-link', { count: unexplainedCount, priority: 'P1', evidence: t.errorLink(unexplainedCount), samples: unexplained });
  }
  const generic = ux.errors.filter((e) => isGenericError(e.text));
  if (generic.length) {
    hits.set('error-wording', { count: generic.length, priority: 'P1', evidence: t.errorWording(list(generic.map((e) => `"${e.text}"`))), samples: generic.map((e) => e.sel) });
  }
  return hits;
}

const rank: Record<UxPriority, number> = { P0: 0, P1: 1, P2: 2, P3: 3 };

export function auditRenderedUx(input: AuditRenderedUxInput) {
  const locale = input.locale ?? 'en';
  const t = say[locale];
  if (!input.measurements.length || input.measurements.length > UX_LIMITS.measurements) throw new UxAuditError(`pass 1 to ${UX_LIMITS.measurements} measurements, one per viewport`);
  // Leaving one out would report signals as clean for a viewport nobody measured.
  const measured = input.measurements;
  const without = measured.filter((m) => !m.ux);
  if (without.length) {
    throw new UxAuditError(`no ux section in the measurement for ${without.map((m) => `${m.viewport.width}px`).join(' and ')}: run the probe from ${CRAFT_PROBE_URI} (version ${CRAFT_PROBE_VERSION} or later) on the rendered page at that width and pass what it returns`);
  }
  // One entry per signal, across viewports: the worst priority, the largest count, evidence from the narrowest viewport.
  const merged = new Map<UxSignalId, Hit & { viewports: number[] }>();
  for (const m of [...measured].sort((a, b) => a.viewport.width - b.viewport.width)) {
    for (const [id, hit] of signalsOf(m.ux!, m.viewport.width, locale)) {
      const prev = merged.get(id);
      if (!prev) { merged.set(id, { ...hit, viewports: [m.viewport.width] }); continue; }
      prev.viewports.push(m.viewport.width);
      prev.count = Math.max(prev.count, hit.count);
      if (rank[hit.priority] < rank[prev.priority]) prev.priority = hit.priority;
      prev.samples = [...new Set([...prev.samples, ...hit.samples])];
    }
  }
  const signals = UX_SIGNALS.filter((id) => merged.has(id)).map((id) => {
    const hit = merged.get(id)!;
    const symptom = SIGNAL_SYMPTOM[id];
    return {
      id, symptom, priorityHint: hit.priority, viewports: hit.viewports, count: hit.count,
      evidence: hit.evidence, samples: hit.samples.slice(0, 4),
      uxPrincipleIds: [...SYMPTOMS[symptom].uxPrincipleIds], designPrincipleIds: [...SYMPTOMS[symptom].designPrincipleIds],
      confirm: t.confirm[id],
    };
  }).sort((a, b) => rank[a.priorityHint] - rank[b.priorityHint]);
  const all = measured.map((m) => m.ux!);
  const hasForms = all.some((ux) => ux.forms.some((f) => f.fields > 0));
  const notMeasured = (['errors', 'keyboard', 'timing', 'progress', 'states'] as const)
    .filter((key) => key === 'errors' ? hasForms && all.every((ux) => !ux.errors.length && ux.forms.every((f) => !f.invalidUnexplained.length))
      : key === 'progress' ? hasForms && all.every((ux) => !ux.status.progress)
        : true)
    .map((key) => ({ area: NOT_MEASURED_AREA[key], what: t.notMeasured[key] }));
  const symptoms = [...new Set(signals.map((s) => s.symptom))];
  const identity = {
    rulesetHash: stableHashOf({ bands: UX_BANDS, signals: UX_SIGNALS, generic: GENERIC_ERROR.map(String) }),
    probe: { uri: CRAFT_PROBE_URI, playwrightUri: CRAFT_PROBE_PLAYWRIGHT_URI, versions: [...new Set(measured.map((m) => m.probeVersion))] },
    inputHash: stableHashOf({ measurements: input.measurements, surface: input.surface ?? null }),
  };
  return {
    schema: UX_AUDIT_SCHEMA,
    locale,
    identity,
    measured: measured.map((m) => ({ ...(m.targetId ? { targetId: m.targetId } : {}), viewport: m.viewport, targets: m.ux!.targets.count, forms: m.ux!.forms.length, choices: m.ux!.choices.length, limits: m.ux!.limits })),
    claim: 'candidates-not-verdicts' as const,
    guidance: signals.length ? t.candidates : t.none,
    signals,
    clean: UX_SIGNALS.filter((id) => !merged.has(id)),
    notMeasured,
    next: symptoms.length
      ? { tool: 'get_ux_principle_plan' as const, args: { symptoms, ...(input.surface ? { surface: input.surface } : {}), locale }, note: t.next }
      : null,
  };
}

export type UxAuditResult = ReturnType<typeof auditRenderedUx>;

export function renderUxAudit(result: UxAuditResult): string {
  const t = say[result.locale];
  const lines = [`# ${t.heading} (${result.locale})`, '', result.guidance, ''];
  for (const s of result.signals) {
    lines.push(`- [${s.priorityHint}] ${s.id} → ${s.symptom} (${s.viewports.map((w) => `${w}px`).join(', ')}): ${s.evidence}`);
    if (s.samples.length) lines.push(`  - ${s.samples.join(' · ')}`);
    lines.push(`  - ${s.uxPrincipleIds.join(', ') || '—'} | ${s.designPrincipleIds.join(', ')}`);
    lines.push(`  - ${s.confirm}`);
  }
  if (result.clean.length) lines.push('', `${t.clean}: ${result.clean.join(', ')}`);
  if (result.notMeasured.length) {
    lines.push('');
    for (const item of result.notMeasured) lines.push(`- (${item.area}) ${item.what}`);
  }
  if (result.next) lines.push('', `${result.next.note} symptoms: ${result.next.args.symptoms.join(', ')}`);
  return lines.join('\n');
}

export const UX_PROBE_NOTE: LocalizedText = L(
  'Run the probe (it is the craft probe; probe 2 adds measurement.ux) on the rendered page at a narrow and a wide viewport, then call audit_rendered_ux with what it returns.',
  '렌더된 페이지의 좁은 화면과 넓은 화면에서 측정 스크립트(craft probe이며, probe 2부터 measurement.ux를 함께 잽니다)를 실행하고, 그 결과로 audit_rendered_ux를 호출하세요.',
  '描画されたページの狭い画面と広い画面で測定スクリプト(craft probeで、probe 2からmeasurement.uxも測ります)を実行し、その結果でaudit_rendered_uxを呼びます。',
);
export const uxProbeNote = (locale: Lang) => text(UX_PROBE_NOTE, locale);
