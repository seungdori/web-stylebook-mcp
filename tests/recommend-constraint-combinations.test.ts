// Three reviews in a row found constraints read as the opposite of what they say, each time in a new combination of a
// refusal and its neighbors. These tests build the combinations from short statements whose meaning is known.
import { describe, expect, it } from 'vitest';
import { readConstraint } from '../src/recommendation/constraints.js';
import type { ConstraintNeed } from '../src/recommendation/constraints.js';

/**
 * What a statement asks for. `bare`: it names a subject and leaves what is wanted to its neighbors. `foreign`: it has words
 * the reader does not know, so it may refuse its neighbors in a way the reader cannot see. `near`: refuses only what is joined before it.
 */
interface Statement { text: string; asks: ConstraintNeed[]; bare?: boolean; refuses?: 'ahead' | 'behind' | 'near'; waives?: boolean; foreign?: boolean }
const say = (asks: ConstraintNeed[], texts: string[], more: Partial<Statement> = {}): Statement[] => texts.map((text) => ({ text, asks, ...more }));
const [dark, light, still, plain] = [['dark-mode'], ['light-mode'], ['reduced-motion-required'], ['no-decoration']] as ConstraintNeed[][];

const LANGUAGES: Record<string, { statements: Statement[]; lists: string[]; heads: string[] }> = {
  English: {
    statements: [
      ...say(dark!, ['dark mode required', 'must support dark mode', 'dark theme is mandatory', 'I want dark mode', "don't forget dark mode"]),
      ...say(dark!, ['dark mode', 'dark backgrounds', 'dark themes', 'black background'], { bare: true }),
      ...say(light!, ['no dark mode', 'avoid dark backgrounds', 'never use dark themes'], { refuses: 'ahead' }),
      ...say(light!, ['dark mode is not allowed', 'dark backgrounds are forbidden'], { refuses: 'behind' }),
      ...say([], ['dark mode is optional', "dark mode isn't required", 'dark mode is not needed', 'dark mode is not the default', "dark mode shouldn't be the default", 'dark mode - no', 'dark mode: no'], { waives: true }),
      ...say([], ['no need for dark mode', 'no dark mode required', "don't need dark mode", 'no white background', 'optional: dark mode'], { waives: true }),
      ...say([], ['no gradients', 'avoid neon', 'I hate neon', 'steer clear of gradients', 'gradients should be avoided', 'neon glows are not OK', 'gradients must not be used', 'glows are out of scope', 'gradients are not allowed', 'shadows'], { foreign: true }),
      ...say([], ["reduced motion isn't required", 'animations must not be limited', 'high contrast is not necessary'], { waives: true }),
      ...say(['high-contrast-required'], ['high contrast'], { bare: true }), ...say(['keyboard-first'], ['keyboard navigation'], { bare: true }),
      ...say(light!, ['light mode only', 'must support light mode']), ...say(light!, ['light mode', 'light backgrounds'], { bare: true }),
      ...say(dark!, ['no light mode'], { refuses: 'ahead' }), ...say(dark!, ['light mode is not allowed'], { refuses: 'behind' }), ...say([], ['light mode is optional'], { waives: true }),
      ...say(still!, ['no animations', 'avoid motion'], { refuses: 'ahead' }), ...say(still!, ['animations are prohibited'], { refuses: 'behind' }), ...say(still!, ['reduced motion']),
      ...say(plain!, ['no decoration'], { refuses: 'ahead' }), ...say([], ['WCAG AA', 'Korean copy']),
    ],
    lists: [', ', ' and ', '; ', '\n- ', ' or ', ' & '],
    heads: ['Avoid: ', 'Avoid the following:\n- ', 'Forbidden: ', 'Not allowed:\n', "Don'ts:\n- ", 'Out of scope: ', 'Exclusions: '],
  },
  Korean: {
    statements: [
      ...say(dark!, ['다크 모드 필수', '다크 모드로 해 주세요', '다크 모드가 있어야 해요', '다크 모드가 없으면 안 됨']),
      ...say(dark!, ['다크 모드', '어두운 배경', '어두운 테마', '검정 배경'], { bare: true }),
      ...say(light!, ['다크 모드 금지', '어두운 배경 제외', '다크 모드는 안 됨', '어두운 배경은 피해 주세요'], { refuses: 'behind' }),
      ...say([], ['다크 모드는 선택 사항', '다크 모드는 필요 없음', '다크 모드는 필요하지 않음', '다크 모드는 필수가 아님', '다크 모드 없어도 됨', '다크 모드는 기본이 아님', '흰 배경 금지'], { waives: true }),
      ...say(['high-contrast-required'], ['고대비'], { bare: true }), ...say(['keyboard-first'], ['키보드 조작'], { bare: true }),
      ...say(light!, ['라이트 모드 필수']), ...say(light!, ['라이트 모드', '밝은 배경'], { bare: true }), ...say(dark!, ['라이트 모드 금지'], { refuses: 'behind' }), ...say([], ['라이트 모드는 선택'], { waives: true }),
      ...say(still!, ['애니메이션 금지'], { refuses: 'behind' }), ...say(still!, ['모션 최소화']), ...say(plain!, ['장식 없이'], { refuses: 'near' }), ...say(plain!, ['장식 배제'], { refuses: 'behind' }),
      ...say([], ['그라디언트 금지', '네온 제외', '네온은 쓰지 않기', '그라디언트는 싫어요', '네온은 원하지 않아요', '그라디언트는 없어야 함', '그림자'], { foreign: true }), ...say([], ['한국어 카피']),
    ],
    lists: [', ', ' 및 ', '와 ', '과 ', '\n- ', ' 또는 ', ' 그리고 '],
    heads: ['금지: ', '다음은 금지:\n- ', '사용 금지 항목: ', '제외:\n', '싫어하는 것: ', '하지 말아야 할 것:\n- '],
  },
  Japanese: {
    statements: [
      ...say(dark!, ['ダークモード必須', 'ダークモードが必要', 'ダークモードで作ってください', 'ダークモードがないと困る']),
      ...say(dark!, ['ダークモード', '暗い背景', '暗いテーマ', '黒背景'], { bare: true }),
      ...say(light!, ['ダークモード禁止', '暗い背景は避ける'], { refuses: 'behind' }), ...say(light!, ['ダークモードなし'], { refuses: 'near' }),
      ...say([], ['ダークモードは任意', 'ダークモード不要', 'ダークモードは必要ない', 'ダークモードは必要としない', 'ダークモードは必須ではない', 'ダークモードなしでもいい', '白背景は禁止'], { waives: true }),
      ...say(['high-contrast-required'], ['ハイコントラスト'], { bare: true }), ...say(['keyboard-first'], ['キーボード操作'], { bare: true }),
      ...say(light!, ['ライトモード必須']), ...say(light!, ['ライトモード', '明るい背景'], { bare: true }), ...say(dark!, ['ライトモード禁止'], { refuses: 'behind' }), ...say([], ['ライトモードは任意'], { waives: true }),
      ...say(still!, ['アニメーション禁止'], { refuses: 'behind' }), ...say(still!, ['動きを減らす']), ...say(plain!, ['装飾なし'], { refuses: 'near' }),
      ...say([], ['グラデーション禁止', 'ネオンは避ける', 'ネオンはやめてください', 'グラデーションは使わず', 'ネオンは入れないで', '影'], { foreign: true }), ...say([], ['日本語コピー']),
    ],
    lists: ['、', 'と', '\n- ', 'または', '・'],
    heads: ['禁止：', '次は禁止:\n- ', '使用禁止: ', '避けたいもの：\n- ', '対象外：'],
  },
};
const JOINS = /[와과と]/;
const EITHER = / or |또는|または/;

describe.each(Object.entries(LANGUAGES))('%s constraints', (_, { statements, lists, heads }) => {
  it('one statement asks only for what it says', () => {
    for (const { text, asks } of statements) {
      const { needs, unread } = readConstraint(text);
      expect(needs.every((need) => asks.includes(need)), `${text} -> ${needs}`).toBe(true);
      expect(needs.length + unread.length > 0 || !asks.length, `${text} is dropped`).toBe(true);
    }
  });

  it('two statements ask only for what either says, and one that is not read is reported', () => {
    const wrong: string[] = [];
    for (const list of lists) {
      for (const [a, b] of statements.flatMap((x) => statements.map((y) => [x, y] as const))) {
        const text = a.text + list + b.text;
        const { needs, unread } = readConstraint(text);
        // A bare subject that its neighbor may refuse is refused as likely as asked for.
        const turned = (it: Statement, other: Statement, side: 'ahead' | 'behind') =>
          it.bare === true && (other.foreign === true || other.waives === true || other.refuses === side || (other.refuses === 'near' && side === 'behind' && JOINS.test(list)));
        const allowed = [...(turned(a, b, 'behind') ? [] : a.asks), ...(turned(b, a, 'ahead') ? [] : b.asks)];
        if (needs.some((need) => !allowed.includes(need))) wrong.push(`${JSON.stringify(text)} -> ${needs}`);
        // "Dark mode or light mode" accepts any style, so there is nothing left to report.
        const either = EITHER.test(list) && [...a.asks, ...b.asks].sort().join() === 'dark-mode,light-mode';
        const lost = either ? undefined : [a, b].find((it) => it.asks.some((need) => !needs.includes(need)) && !unread.some((clause) => clause.includes(it.text)));
        if (lost) wrong.push(`${JSON.stringify(text)} drops ${JSON.stringify(lost.text)}`);
      }
    }
    expect(wrong.slice(0, 40), `${wrong.length} wrong`).toEqual([]);
  }, 60_000);

  it('a dark mode refused or waived anywhere in three statements is never asked for', () => {
    const about = (it: Statement) => /dark|다크|어두운|ダーク|暗い/.test(it.text);
    const turned = statements.filter((it) => about(it) && !it.asks.includes('dark-mode'));
    const others = statements.filter((it) => (it.bare || it.foreign || it.refuses) && !it.asks.includes('light-mode') && !(it.asks.includes('dark-mode') && !it.bare));
    const wrong: string[] = [];
    for (const [i, no] of turned.entries()) for (const [j, x] of others.entries()) for (const [k, y] of others.entries()) {
      const [first, second] = [lists[(i + j) % lists.length]!, lists[(j + k) % lists.length]!];
      const order = [[no, x, y], [x, no, y], [x, y, no]][(i + j + k) % 3]!;
      const text = order[0]!.text + first + order[1]!.text + second + order[2]!.text;
      if (readConstraint(text).needs.includes('dark-mode')) wrong.push(JSON.stringify(text));
    }
    expect(wrong.slice(0, 40), `${wrong.length} wrong`).toEqual([]);
  }, 60_000);

  it('a heading that refuses reaches the whole list', () => {
    const subjects = statements.filter((it) => it.bare);
    const beside = [statements.findLast((it) => it.foreign)!, statements.find((it) => it.bare && it.asks.includes('high-contrast-required'))!];
    for (const head of heads) for (const list of lists.filter((l) => !EITHER.test(l))) for (const { text, asks } of subjects) for (const other of beside) {
      if (other.asks.join() === asks.join()) continue;
      for (const all of [head + text, head + other.text + list + text, head + text + list + other.text]) expect(readConstraint(all).needs, all).not.toContain(asks[0]);
    }
  });
});
