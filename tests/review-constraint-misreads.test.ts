// Independent review: ordinary constraint and brief wording that the matchers must not read backwards or as another subject.
import { describe, expect, it } from 'vitest';
import { CatalogRepository } from '../src/catalog/repository.js';
import { recommendDesignDirection } from '../src/recommendation/index.js';
import { describedColorModes, readConstraint } from '../src/recommendation/constraints.js';
import { useCaseWords } from '../src/recommendation/use-case-terms.js';

const repo = CatalogRepository.load();
const needs = (text: string) => readConstraint(text)?.needs ?? [];

describe('a detail about dark mode is not a refusal of it', () => {
  it.each([
    'No pure black in dark mode', 'Text must not disappear in dark mode', "Don't forget dark mode", 'Never ship without dark mode',
    '다크 모드 전환 시 깜빡임 없음', '다크모드에서도 깨짐 없이', 'ダークモードでちらつきなし',
  ])('%s', (text) => expect(needs(text)).not.toContain('light-mode'));
});

describe('waiving dark mode does not require a light one', () => {
  it.each(['No need for dark mode', '다크 모드 지원 안 해도 됨', '다크 모드는 필수가 아님', 'ダークモードは必須ではない'])('%s', (text) => expect(needs(text)).toEqual([]));
});

describe('"unnecessary" describes the decoration, it does not waive the ban', () => {
  it.each(['No unnecessary decoration', '불필요한 장식 금지', '불필요한 장식 없이', '不要な装飾なし'])('%s', (text) => expect(needs(text)).toEqual(['no-decoration']));
  it.each(['No unnecessary animations', '불필요한 애니메이션 금지'])('%s', (text) => expect(needs(text)).toEqual(['reduced-motion-required']));
});

describe('smooth motion or a library ban is not reduced motion', () => {
  it.each(['No animation libraries', '애니메이션이 끊김 없이 부드럽게', 'アニメーションの遅延なし'])('%s', (text) => expect(needs(text)).not.toContain('reduced-motion-required'));
});

it('reports the parts of a combined constraint that it did not use', () => {
  const { missingInformation } = recommendDesignDirection({ productDescription: 'Analytics tool', constraints: ['dark mode, WCAG AA, Korean copy'] }, repo).resolvedContext;
  expect(missingInformation.join(' ')).toContain('WCAG AA');
});

describe('use-case terms do not match inside other words or senses', () => {
  it.each([
    ['전기차 충전소 찾기 앱', 'rail'], ['저자극 스킨케어 브랜드', 'author'], ['제안과 견적을 관리하는 앱', 'healthcare'],
    ['리뷰를 보고 고르는 앱', 'report'], ['Platform to train machine learning models', 'rail'], ['Password manager that stores secrets', 'shop'],
  ])('%s is not %s', (brief, word) => expect(useCaseWords(brief.toLowerCase())).not.toContain(word));
});

describe('second review: a refusal governs the whole list or phrase, not only its first clause', () => {
  it.each([
    'No gradients, shadows, dark backgrounds', 'Avoid neon, dark themes', 'Avoid cards with dark backgrounds', "Don't bother with dark mode",
    'Not compatible with dark mode', '그라디언트, 어두운 배경, 그림자 금지',
  ])('%s does not ask for dark', (text) => expect(needs(text)).not.toContain('dark-mode'));
  it.each(['Not only dark mode', 'Light and fast', 'Light and simple', '라이트 모드와 다크 모드 모두 필요 없음'])('%s does not ask for light', (text) => expect(needs(text)).not.toContain('light-mode'));
});

describe('second review: everyday requirements are read', () => {
  it.each(['darkmode required', 'I want dark mode', 'light/dark mode toggle', '다크모드로 해줘', '다크모드도 있어야 해요', 'ダークモードで作ってください'])('%s', (text) => expect(needs(text)).toContain('dark-mode'));
  it.each(['애니메이션 지양', '動きを少なく'])('%s', (text) => expect(needs(text)).toEqual(['reduced-motion-required']));
  it.each(['장식 없이 깔끔하게', '装飾なしでシンプルに'])('%s', (text) => expect(needs(text)).toEqual(['no-decoration']));
  it.each(['명암비 4.5:1 이상', 'コントラスト比4.5:1以上'])('%s', (text) => expect(needs(text)).toEqual(['high-contrast-required']));
});

describe('third review: constraints read as the opposite of what they say', () => {
  it.each([
    "Dark mode isn't required", "Dark mode isn't necessary", "Dark mode isn't a requirement", "Dark mode shouldn't be the default", 'Dark mode must not be the default',
    'Dark mode - no', 'Dark mode? No.', 'Dark mode, no', 'Avoid dark backgrounds and dark themes', 'Avoid the following:\n- gradients\n- dark backgrounds',
    '어두운 배경과 애니메이션 금지', '어두운 배경과 장식은 피해 주세요', '어두운 배경, 어두운 테마 금지', '暗い背景とアニメーションは禁止', '暗い背景、暗いテーマは禁止',
  ])('%s does not ask for dark', (text) => expect(needs(text)).not.toContain('dark-mode'));
  it.each(['No dark mode required', '다크 모드는 필요하지 않음', 'ダークモードは必要としない'])('%s waives dark, it does not ask for light', (text) => expect(needs(text)).not.toContain('light-mode'));
  it.each(["Reduced motion isn't required", 'Animations must not be limited'])('%s does not ask for less motion', (text) => expect(needs(text)).not.toContain('reduced-motion-required'));
  it("High contrast isn't required does not ask for contrast", () => expect(needs("High contrast isn't required")).not.toContain('high-contrast-required'));
  it.each(['Dark mode, light mode optional', '다크 모드, 라이트 모드는 선택 사항', 'ダークモード、ライトモードは任意'])('%s: waiving one mode does not drop the other silently', (text) => {
    const { needs: read, unread } = readConstraint(text);
    expect(read.includes('dark-mode') || unread.length > 0).toBe(true);
  });
});

describe('fourth review: a bare subject beside a refusal in words the vocabulary does not list', () => {
  it.each([
    'Dark backgrounds and gradients should be avoided', 'Dark backgrounds and gradients must not be used', 'Dark mode and animations are out of scope', 'I hate neon, dark themes',
    'Steer clear of neon, dark themes', "Don'ts:\n- gradients\n- dark backgrounds", 'Out of scope: i18n, dark mode',
    '어두운 배경, 네온은 쓰지 않기', '어두운 배경, 네온은 싫어요', '하지 말아야 할 것:\n- 어두운 배경', '싫어하는 것: 네온, 어두운 배경',
    '暗い背景、ネオンはやめてください', '避けたいもの：\n- ネオン\n- 暗い背景', '対象外：多言語、ダークモード',
  ])('%s does not ask for dark', (text) => expect(needs(text)).not.toContain('dark-mode'));
  it.each(['다크 모드가 필수인 것은 아닌 블로그', 'Clinic site. Dark backgrounds and gradients should be avoided.'])('the description "%s" does not ask for dark', (text) => {
    expect(describedColorModes(text)?.needs ?? []).not.toContain('dark-mode');
  });
});

describe('fifth review: a color mode named in the description is used or reported', () => {
  it.each(['Analytics dashboard, dark mode', 'Analytics dashboard, dark mode only', '분석 대시보드, 다크 모드', '分析ダッシュボード、ダークモード'])('%s', (productDescription) => {
    const { assumptions, missingInformation } = recommendDesignDirection({ productDescription }, repo).resolvedContext;
    expect([...assumptions, ...missingInformation].join('\n')).toMatch(/dark.?mode|다크 모드|ダークモード/i);
  });
});
