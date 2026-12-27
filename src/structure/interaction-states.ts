import { L } from '../foundations/types.js';
import { text } from '../localization.js';
import type { AuditApplicability, AuditAutomationLevel, AuditEvidenceType, AuditSeverity, Lang, LocalizedText } from '../types.js';
import { isRendered } from './dom/cascade.js';
import { parseCss, type CssDeclaration } from './dom/css.js';
import { descendants, elementChildren, selectorPath, type DomElement } from './dom/html.js';
import type { PageModel } from './dom/page.js';
import { matchesComplex, parseSelector, type ComplexSelector, type CompoundSelector } from './dom/selector.js';
import { splitVariants } from './dom/tailwind.js';
import { splitTopLevel } from './dom/values.js';
import { isFontStylesheet } from './assets.js';

/**
 * The opt-in "interaction-states" audit group. Three checks read the submitted HTML and CSS (audit_page_structure with
 * includeGroups ["interaction-states"]): a focus outline removed without another focus style, styled buttons without a
 * hover rule, and styled disabled controls without a disabled rule. The fourth, interaction-hover-feedback, needs the
 * host's pointer: audit_rendered_checks records what the host saw when it hovered controls. Dynamic focus is not here:
 * the catalog check keyboard-focus-is-visible already covers it, and audit_rendered_checks answers it from the probe.
 */
export const INTERACTION_STATE_CHECK_IDS = [
  'interaction-focus-style', 'interaction-hover-style', 'interaction-disabled-style', 'interaction-hover-feedback',
] as const;
export type InteractionStateCheckId = (typeof INTERACTION_STATE_CHECK_IDS)[number];
export type StaticInteractionStateCheckId = Exclude<InteractionStateCheckId, 'interaction-hover-feedback'>;

interface InteractionStateCheckDef {
  id: InteractionStateCheckId;
  severity: AuditSeverity;
  applicability: AuditApplicability;
  evidenceTypes: AuditEvidenceType[];
  automation: AuditAutomationLevel;
  criterion: LocalizedText;
  why: LocalizedText;
  fix: LocalizedText;
}

export const INTERACTION_STATE_CHECKS: readonly InteractionStateCheckDef[] = [
  {
    id: 'interaction-focus-style', severity: 'major', applicability: 'when-present', evidenceTypes: ['dom'], automation: 'automated',
    criterion: L('No CSS rule removes the focus outline of a link, button or field without giving it another visible focus style.', '링크, 버튼, 입력 칸의 focus 윤곽선을 지우는 CSS 규칙은 다른 focus 표시를 함께 줍니다.', 'リンク・ボタン・入力欄のフォーカスの輪郭線を消すCSS規則は、別の見えるフォーカス表示を必ず与えます。'),
    why: L('Without a visible focus style, keyboard users cannot see where they are (WCAG 2.4.7).', 'focus 표시가 없으면 키보드 사용자가 지금 위치를 볼 수 없습니다(WCAG 2.4.7).', 'フォーカス表示がないと、キーボード利用者は今どこにいるか見えません(WCAG 2.4.7)。'),
    fix: L('Keep the outline, or add a :focus-visible rule with an outline or box-shadow of at least 2px in a color that stands out from the background (focus-visible:ring-2 in Tailwind).', '윤곽선을 남기거나, 배경과 구별되는 색으로 2px 이상의 outline이나 box-shadow를 주는 :focus-visible 규칙을 더하세요(Tailwind에서는 focus-visible:ring-2).', '輪郭線を残すか、背景と見分けられる色で2px以上のoutlineかbox-shadowを付ける:focus-visible規則を加えてください(Tailwindではfocus-visible:ring-2)。'),
  },
  {
    id: 'interaction-hover-style', severity: 'minor', applicability: 'when-present', evidenceTypes: ['dom'], automation: 'automated',
    criterion: L('Buttons and button-like links that the page styles have a :hover rule or a hover: utility.', '페이지가 직접 꾸민 버튼과 버튼 모양 링크에 :hover 규칙이나 hover: 유틸리티가 있습니다.', 'ページが独自にスタイルを付けたボタンとボタン型リンクに、:hover規則かhover:ユーティリティがあります。'),
    why: L('A control that does not react to the pointer looks inert, and people are unsure it can be clicked.', '포인터에 반응하지 않는 컨트롤은 멈춘 것처럼 보여서, 눌러도 되는지 망설이게 합니다.', 'ポインターに反応しないコントロールは止まっているように見え、押せるのか迷わせます。'),
    fix: L('Add a :hover rule that changes the background, border or text color of each listed control (hover: in Tailwind), in a color from the style.', '목록의 컨트롤마다 배경, 테두리, 글자 색 중 하나를 바꾸는 :hover 규칙을 더하세요(Tailwind에서는 hover:). 바꾸는 색은 스타일에서 고르세요.', '一覧のコントロールごとに背景・枠線・文字色のどれかを変える:hover規則を加えてください(Tailwindではhover:)。変える色はスタイルから選びます。'),
  },
  {
    id: 'interaction-disabled-style', severity: 'minor', applicability: 'when-present', evidenceTypes: ['dom'], automation: 'automated',
    criterion: L('Disabled controls that the page styles have a :disabled or [aria-disabled] rule, or a disabled: utility, so they look unavailable.', '페이지가 직접 꾸민 비활성 컨트롤에 :disabled나 [aria-disabled] 규칙, 또는 disabled: 유틸리티가 있어서 쓸 수 없는 상태로 보입니다.', 'ページが独自にスタイルを付けた無効なコントロールに:disabledか[aria-disabled]規則、またはdisabled:ユーティリティがあり、使えない状態に見えます。'),
    why: L("The page's own colors replace the browser's disabled look, so a disabled button looks ready to press.", '직접 지정한 색이 브라우저의 비활성 모양을 덮어서, 비활성 버튼이 누를 수 있는 것처럼 보입니다.', '独自の色がブラウザの無効表示を上書きし、無効なボタンが押せるように見えます。'),
    fix: L('Add a :disabled, [aria-disabled="true"] rule (disabled: in Tailwind) that mutes the colors and sets cursor: not-allowed, and keep the label readable.', '색을 낮추고 cursor: not-allowed를 주는 :disabled, [aria-disabled="true"] 규칙을 더하세요(Tailwind에서는 disabled:). 라벨은 읽을 수 있게 두세요.', '色を抑えcursor: not-allowedを付ける:disabled、[aria-disabled="true"]規則を加えてください(Tailwindではdisabled:)。ラベルは読めるままにします。'),
  },
  {
    id: 'interaction-hover-feedback', severity: 'minor', applicability: 'when-present', evidenceTypes: ['interaction', 'screenshot'], automation: 'assisted',
    criterion: L('Pointing at a button or button-like link with the mouse visibly changes it.', '마우스로 버튼이나 버튼 모양 링크를 가리키면 모양이 눈에 띄게 바뀝니다.', 'マウスでボタンやボタン型リンクを指すと、見た目がはっきり変わります。'),
    why: L('A hover rule can exist and still change nothing visible, or lose to another rule; only the rendered page shows it.', '규칙이 있어도 보이는 변화가 없거나 다른 규칙에 밀릴 수 있습니다. 렌더된 페이지에서만 확인할 수 있습니다.', '規則があっても見える変化がない、または別の規則に負けることがあります。描画したページでしか確かめられません。'),
    fix: L('Make the :hover change visible on the rendered control: change its background, border or text color, or add an underline, and check that a later rule does not override it.', '렌더된 컨트롤에서 :hover 변화가 보이게 하세요. 배경, 테두리, 글자 색을 바꾸거나 밑줄을 더하고, 뒤에 오는 규칙이 이를 덮지 않는지 확인하세요.', '描画したコントロールで:hoverの変化が見えるようにしてください。背景・枠線・文字色を変えるか下線を加え、後の規則が上書きしていないか確かめます。'),
  },
];

/** Audit-plan checks for the interaction-states group. */
export function interactionStateChecks(locale: Lang) {
  return INTERACTION_STATE_CHECKS.map((check) => ({
    id: check.id, severity: check.severity, applicability: check.applicability, evidenceTypes: [...check.evidenceTypes],
    automation: check.automation, criterion: text(check.criterion, locale), why: text(check.why, locale), remediation: text(check.fix, locale),
  }));
}

export function interactionStateFix(id: InteractionStateCheckId, locale: Lang): string {
  return text(INTERACTION_STATE_CHECKS.find((check) => check.id === id)!.fix, locale);
}

type Verdict = 'PASS' | 'FIX_NOW' | 'RISK' | 'NOT_APPLICABLE' | 'NOT_VERIFIED';
export interface InteractionStateReport { checkId: StaticInteractionStateCheckId; verdict: Verdict; count: number; items: string[]; note?: string }

const ITEMS = 5;
type State = 'hover' | 'focus' | 'focus-within' | 'disabled';
interface StateRule {
  state: State;
  /** The rule's selector up to the element that takes the state, with the state removed: the element hovered, focused or disabled. */
  carrier: ComplexSelector;
  /** The whole selector with every state removed: the element the declarations style. */
  styled: ComplexSelector;
  /** :focus together with :not(:focus-visible): applies to pointer focus only, so it neither removes nor shows keyboard focus. */
  pointerOnly: boolean;
  declarations: CssDeclaration[];
}

const STATE_PSEUDOS: Record<string, State> = { hover: 'hover', focus: 'focus', 'focus-visible': 'focus', 'focus-within': 'focus-within', disabled: 'disabled' };
const STATE_TEXT = /:(?:hover|focus|disabled)|\[\s*(?:aria-)?disabled/i;
const CONTROL_ROLES = new Set(['button', 'link', 'tab', 'menuitem', 'checkbox', 'radio', 'switch', 'option', 'combobox', 'textbox', 'searchbox']);
const OUTLINE_PROPS = ['outline', 'outline-style', 'outline-width', 'outline-color'];
const VISIBLE_PROP = /^(?:outline(?:-style|-width|-color|-offset)?|box-shadow|border(?:-[a-z-]+)?|background(?:-color|-image)?|color|text-decoration(?:-[a-z]+)?|text-underline-offset|transform|scale|translate|filter|opacity|--tw-ring-[a-z-]+|--tw-shadow[a-z-]*)$/;
const REMOVED_OUTLINE = /(?:^|\s)(?:none|0|0px|transparent)(?:\s|$)/i;
const NO_SHADOW = /^(?:none|initial|unset)$/i;
const TAILWIND_STATE: Record<string, State> = {
  hover: 'hover', focus: 'focus', 'focus-visible': 'focus', 'focus-within': 'focus-within', disabled: 'disabled', 'aria-disabled': 'disabled',
};
const OUTLINE_REMOVAL_UTILITIES = new Set(['outline-none', 'outline-hidden', 'outline-0']);

const isStatePseudo = (pseudo: CompoundSelector['pseudos'][number]) => Object.hasOwn(STATE_PSEUDOS, pseudo.name);
/** :is(:hover, :focus-visible) and the like: a list whose every item is one state and nothing else. */
const isStateList = (pseudo: CompoundSelector['pseudos'][number]) => (pseudo.name === 'is' || pseudo.name === 'where')
  && !!pseudo.list?.length && pseudo.list.every((item) => item.compounds.length === 1 && !item.pseudoElement
    && isBareState(item.compounds[0]!));
const isBareState = (compound: CompoundSelector) => !compound.tag && !compound.ids.length && !compound.classes.length
  && !compound.attrs.length && compound.pseudos.length === 1 && isStatePseudo(compound.pseudos[0]!);
const isDisabledAttr = (attr: CompoundSelector['attrs'][number]) => attr.name === 'disabled'
  || (attr.name === 'aria-disabled' && (attr.op === null || (attr.op === '=' && attr.value === 'true')));
const pointerOnlyFocus = (compound: CompoundSelector) => compound.pseudos.some((pseudo) => pseudo.name === 'not'
  && !!pseudo.list?.some((item) => item.compounds.some((inner) => inner.pseudos.some((p) => p.name === 'focus-visible'))));

function statesOf(compound: CompoundSelector): State[] {
  const states = new Set<State>();
  for (const pseudo of compound.pseudos) {
    if (isStatePseudo(pseudo)) states.add(STATE_PSEUDOS[pseudo.name]!);
    else if (isStateList(pseudo)) for (const item of pseudo.list!) states.add(STATE_PSEUDOS[item.compounds[0]!.pseudos[0]!.name]!);
  }
  if (compound.attrs.some(isDisabledAttr)) states.add('disabled');
  return [...states];
}

function withoutStates(compound: CompoundSelector): CompoundSelector {
  const stripped: CompoundSelector = {
    tag: compound.tag, ids: compound.ids, classes: compound.classes,
    attrs: compound.attrs.filter((attr) => !isDisabledAttr(attr)),
    pseudos: compound.pseudos.filter((pseudo) => !isStatePseudo(pseudo) && !isStateList(pseudo)),
  };
  const empty = !stripped.tag && !stripped.ids.length && !stripped.classes.length && !stripped.attrs.length && !stripped.pseudos.length;
  return empty ? { ...stripped, tag: '*' } : stripped;
}

/** Every rule of the page's CSS that styles a hover, focus or disabled state, with the elements it can apply to. */
function stateRules(page: PageModel, css: readonly string[]): { rules: StateRule[]; unparsed: number } {
  const rules: StateRule[] = [];
  let unparsed = 0;
  for (const source of [...css, ...page.html.styleSheets]) {
    if (!STATE_TEXT.test(source)) continue;
    for (const rule of parseCss(source, page.ctx).rules) {
      if (!STATE_TEXT.test(rule.selectorText)) continue;
      for (const selectorText of splitTopLevel(rule.selectorText)) {
        if (!STATE_TEXT.test(selectorText)) continue;
        const selector = parseSelector(selectorText);
        if (!selector) { unparsed++; continue; }
        const styled: ComplexSelector = { ...selector, compounds: selector.compounds.map(withoutStates), specificity: [0, 0, 0] };
        selector.compounds.forEach((compound, index) => {
          for (const state of statesOf(compound)) {
            rules.push({
              state,
              carrier: { compounds: styled.compounds.slice(0, index + 1), combinators: selector.combinators.slice(0, index), pseudoElement: null, specificity: [0, 0, 0] },
              styled,
              pointerOnly: state === 'focus' && pointerOnlyFocus(compound),
              declarations: rule.declarations,
            });
          }
        });
      }
    }
  }
  return { rules, unparsed };
}

const removesOutline = (declaration: CssDeclaration) => OUTLINE_PROPS.includes(declaration.prop) && REMOVED_OUTLINE.test(declaration.value.trim());
const showsChange = (declaration: CssDeclaration) => VISIBLE_PROP.test(declaration.prop) && !removesOutline(declaration)
  && !(declaration.prop === 'box-shadow' && NO_SHADOW.test(declaration.value.trim()));

function isControl(element: DomElement): boolean {
  const tag = element.tag;
  if (tag === 'button' || tag === 'select' || tag === 'textarea' || tag === 'summary') return true;
  if (tag === 'a') return element.attrs.has('href');
  if (tag === 'input') return (element.attrs.get('type') ?? '').toLowerCase() !== 'hidden';
  if (CONTROL_ROLES.has((element.attrs.get('role') ?? '').toLowerCase())) return true;
  const tabindex = element.attrs.get('tabindex');
  return (tabindex !== undefined && Number(tabindex) >= 0) || (element.attrs.get('contenteditable') ?? 'false') !== 'false';
}

function isButtonLike(element: DomElement): boolean {
  if (element.tag === 'button' || (element.attrs.get('role') ?? '').toLowerCase() === 'button') return true;
  if (element.tag === 'input') return /^(?:submit|button|reset)$/i.test(element.attrs.get('type') ?? '');
  return element.tag === 'a' && element.attrs.has('href');
}

const filled = (value: string | undefined) => !!value && !/^(?:transparent|none|initial|unset|inherit|rgba\([^)]*,\s*0\)|#0000|#00000000)$/i.test(value.trim());
const bordered = (value: string | undefined) => !!value && !/^(?:none|0|0px|initial|unset)(?:\s|$)/i.test(value.trim()) && !/\bnone\b/i.test(value);

/** The page paints the control itself: a background or a border, which replace the browser's own state styles. */
function isStyled(page: PageModel, element: DomElement): boolean {
  return filled(page.styles.get(element, 'background-color')) || filled(page.styles.get(element, 'background'))
    || bordered(page.styles.get(element, 'border')) || bordered(page.styles.get(element, 'border-width'))
    || bordered(page.styles.get(element, 'border-bottom'));
}

/** Tailwind classes on one element, as [state, utility] pairs; utilities without a state variant have state null. */
function utilities(element: DomElement): Array<{ state: State | null; group: boolean; utility: string }> {
  return element.classes.map((cls) => {
    const parts = splitVariants(cls);
    const utility = (parts.pop() ?? '').replace(/^!|!$/g, '');
    let state: State | null = null;
    let group = false;
    for (const variant of parts) {
      const named = /^(group|peer)-(.+)$/.exec(variant);
      if (named && Object.hasOwn(TAILWIND_STATE, named[2]!)) { state = TAILWIND_STATE[named[2]!]!; group = named[1] === 'group'; }
      else if (Object.hasOwn(TAILWIND_STATE, variant)) state = TAILWIND_STATE[variant]!;
    }
    return { state, group, utility };
  });
}

function ancestorsOrSelf(element: DomElement): DomElement[] {
  const out: DomElement[] = [];
  for (let node: DomElement | null = element; node && node.tag !== '#document'; node = node.parent) out.push(node);
  return out;
}

/**
 * A state of `element` (it is hovered, focused or disabled) changes the look of `element` or something inside it:
 * the rule's state sits on the element or an ancestor, and the rule styles the element or a descendant.
 */
function stateStyles(rules: readonly StateRule[], element: DomElement, state: State, test: (declaration: CssDeclaration) => boolean): boolean {
  const chain = ancestorsOrSelf(element);
  // `input:focus-visible + label` draws the focus of a hidden native control on the label beside it.
  const next = element.parent ? elementChildren(element.parent)[elementChildren(element.parent).indexOf(element) + 1] : undefined;
  const inside = [element, ...descendants(element).slice(0, 40), ...(next ? [next] : [])];
  return rules.some((rule) => rule.state === state && !rule.pointerOnly && rule.declarations.some(test)
    && chain.some((node) => matchesComplex(node, rule.carrier)) && inside.some((node) => matchesComplex(node, rule.styled)));
}

/** A Tailwind state utility on the element, or a group-* one inside an element marked "group". */
function tailwindState(element: DomElement, state: State, test: (utility: string) => boolean): boolean {
  if (utilities(element).some((u) => u.state === state && !u.group && test(u.utility))) return true;
  if (!element.classes.includes('group')) return false;
  return descendants(element).slice(0, 40).some((node) => utilities(node).some((u) => u.state === state && u.group && test(u.utility)));
}

export function interactionStateReports(page: PageModel, css: readonly string[]): InteractionStateReport[] {
  const { rules, unparsed } = stateRules(page, css);
  const controls = page.html.elements.filter((element) => isControl(element) && isRendered(page.styles, element));
  const report = (checkId: StaticInteractionStateCheckId, verdict: Verdict, flagged: DomElement[] = [], note?: string): InteractionStateReport => ({
    checkId, verdict, count: flagged.length, items: flagged.slice(0, ITEMS).map(selectorPath), ...(note ? { note } : {}),
  });

  // Focus: an outline removed by a plain rule, a :focus rule or an outline utility, with nothing shown on keyboard focus.
  const removed = (element: DomElement) => OUTLINE_PROPS.some((prop) => {
    const value = page.styles.get(element, prop);
    return !!value && removesOutline({ prop, value, important: false });
  }) || stateStyles(rules, element, 'focus', removesOutline)
    || utilities(element).some((u) => OUTLINE_REMOVAL_UTILITIES.has(u.utility) && (u.state === null || u.state === 'focus'));
  const shown = (element: DomElement) => stateStyles(rules, element, 'focus', showsChange)
    || stateStyles(rules, element, 'focus-within', showsChange)
    || ancestorsOrSelf(element).some((node) => rules.some((rule) => rule.state === 'focus-within' && rule.declarations.some(showsChange) && matchesComplex(node, rule.carrier)))
    || tailwindState(element, 'focus', (utility) => !OUTLINE_REMOVAL_UTILITIES.has(utility))
    || ancestorsOrSelf(element).some((node) => utilities(node).some((u) => u.state === 'focus-within'));
  const noFocus = controls.filter((element) => removed(element) && !shown(element));

  // Hover: controls the page paints itself, where the browser's own hover look no longer shows.
  const isDisabled = (element: DomElement) => element.attrs.has('disabled') || element.attrs.get('aria-disabled') === 'true';
  const buttons = controls.filter((element) => isButtonLike(element) && !isDisabled(element));
  const painted = buttons.filter((element) => isStyled(page, element));
  const noHover = painted.filter((element) => !stateStyles(rules, element, 'hover', showsChange) && !tailwindState(element, 'hover', () => true));

  // Disabled: controls disabled in the markup that the page paints, without a disabled rule or a muted look of their own.
  const disabledControls = page.html.elements.filter((element) => isDisabled(element) && (element.tag !== 'fieldset') && isRendered(page.styles, element));
  const mutedItself = (element: DomElement) => {
    const opacity = Number.parseFloat(page.styles.get(element, 'opacity') ?? '1');
    return opacity < 0.95 || /not-allowed/.test(page.styles.get(element, 'cursor') ?? '') || /grayscale/.test(page.styles.get(element, 'filter') ?? '');
  };
  const noDisabled = disabledControls.filter((element) => isStyled(page, element) && !mutedItself(element)
    && !stateStyles(rules, element, 'disabled', () => true) && !tailwindState(element, 'disabled', () => true));

  const incomplete = page.styles.exhausted;
  const linkedSheets = !css.length && page.html.elements.some((element) => element.tag === 'link'
    && /\bstylesheet\b/i.test(element.attrs.get('rel') ?? '') && !isFontStylesheet(element.attrs.get('href') ?? ''));
  // population: the markup alone decides whether the check applies; candidates also need the page's own styles,
  // which an unsubmitted linked stylesheet may hold.
  const judge = (checkId: StaticInteractionStateCheckId, population: DomElement[], candidates: DomElement[], flagged: DomElement[], failing: Verdict): InteractionStateReport => {
    if (incomplete) return report(checkId, 'NOT_VERIFIED', [], 'exhausted');
    if (!population.length) return report(checkId, 'NOT_APPLICABLE');
    if (flagged.length) return report(checkId, failing, flagged);
    if (linkedSheets) return report(checkId, 'NOT_VERIFIED', [], 'linked');
    if (!candidates.length) return report(checkId, 'NOT_APPLICABLE');
    return report(checkId, 'PASS', [], unparsed ? 'unparsed' : undefined);
  };
  return [
    judge('interaction-focus-style', controls, controls, noFocus, 'FIX_NOW'),
    judge('interaction-hover-style', buttons, painted, noHover, 'RISK'),
    judge('interaction-disabled-style', disabledControls, disabledControls, noDisabled, 'RISK'),
  ];
}

const notes: Record<Lang, { found: (n: number) => string; clean: string; none: Record<StaticInteractionStateCheckId, string>; exhausted: string; linked: string; unparsed: string; limit: string; record: string }> = {
  en: {
    found: (n) => `${n} found: `,
    clean: 'Nothing found.',
    none: {
      'interaction-focus-style': 'The page has no link, button or field.',
      'interaction-hover-style': 'The page paints no button or button-like link of its own.',
      'interaction-disabled-style': 'No control is disabled in the markup; a disabled state added by script is not seen here.',
    },
    exhausted: 'The stylesheets exceeded the selector budget, so the state rules could not be matched.',
    linked: 'The page links stylesheets that were not submitted; pass them in css to check their state rules.',
    unparsed: 'Some state selectors use syntax this checker does not read.',
    limit: 'Interaction-state checks read the submitted HTML and CSS: classes or styles a script adds at runtime are not seen, and how a state looks needs the rendered page (audit_rendered_checks).',
    record: 'To record the interaction-state checks, include "interaction-states" in the get_design_audit_plan includeGroups and submit interactionStates.evidence and interactionStates.results as well.',
  },
  ko: {
    found: (n) => `${n}개: `,
    clean: '찾은 문제가 없습니다.',
    none: {
      'interaction-focus-style': '페이지에 링크, 버튼, 입력 칸이 없습니다.',
      'interaction-hover-style': '페이지가 직접 꾸민 버튼이나 버튼 모양 링크가 없습니다.',
      'interaction-disabled-style': '마크업에 비활성 컨트롤이 없습니다. 스크립트가 나중에 넣는 비활성 상태는 여기서 보이지 않습니다.',
    },
    exhausted: '스타일시트가 선택자 한도를 넘어서 상태 규칙을 맞춰 보지 못했습니다.',
    linked: '페이지가 제출하지 않은 스타일시트를 불러옵니다. 그 상태 규칙까지 보려면 css로 넘기세요.',
    unparsed: '일부 상태 선택자는 이 검사가 읽지 못하는 문법을 씁니다.',
    limit: 'interaction-state 검사는 제출한 HTML과 CSS만 읽습니다. 스크립트가 실행 중에 붙이는 클래스와 스타일은 보이지 않고, 상태가 실제로 어떻게 보이는지는 렌더된 페이지(audit_rendered_checks)에서 확인해야 합니다.',
    record: 'interaction-state 검사를 기록하려면 get_design_audit_plan의 includeGroups에 "interaction-states"를 넣고, interactionStates.evidence와 interactionStates.results도 제출하세요.',
  },
  ja: {
    found: (n) => `${n}件: `,
    clean: '問題は見つかりませんでした。',
    none: {
      'interaction-focus-style': 'ページにリンク・ボタン・入力欄がありません。',
      'interaction-hover-style': 'ページが独自にスタイルを付けたボタンやボタン型リンクがありません。',
      'interaction-disabled-style': 'マークアップに無効なコントロールがありません。スクリプトが後から付ける無効状態はここでは見えません。',
    },
    exhausted: 'スタイルシートがセレクターの上限を超えたため、状態の規則を照合できませんでした。',
    linked: 'ページが提出されていないスタイルシートを読み込んでいます。その状態の規則も見るには css で渡してください。',
    unparsed: '一部の状態セレクターは、この検査が読めない構文を使っています。',
    limit: 'interaction-state 検査は提出したHTMLとCSSだけを読みます。スクリプトが実行中に付けるクラスやスタイルは見えず、状態が実際にどう見えるかは描画したページ(audit_rendered_checks)で確かめる必要があります。',
    record: 'interaction-state 検査を記録するには、get_design_audit_plan の includeGroups に "interaction-states" を含め、interactionStates.evidence と interactionStates.results も提出してください。',
  },
};

export function interactionStateText(locale: Lang) {
  return notes[locale];
}
