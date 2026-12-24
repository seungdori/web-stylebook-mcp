// The word matcher reduced the catalog's "no-dark-only" to the word "dark", so "must support dark mode" and "dark only"
// both lowered every dark style and put quiet-utility, a light one, first. Korean and Japanese constraints were never
// read at all, and nothing said so.
import { describe, expect, it } from 'vitest';
import { CatalogRepository } from '../src/catalog/repository.js';
import { recommendDesignDirection } from '../src/recommendation/index.js';
import { RISK_NEEDS, breaksNeed, readConstraint } from '../src/recommendation/constraints.js';
import type { ProductContext } from '../src/recommendation/types.js';

const repo = CatalogRepository.load();
const needs = (text: string) => readConstraint(text).needs.sort();
const BRIEF: ProductContext = { productDescription: 'Analytics tool for ops teams', productType: 'data-analytics' };
const run = (extra: Partial<ProductContext>) => recommendDesignDirection({ ...BRIEF, candidateLimit: 10, ...extra }, repo);
const has = (id: string, mode: 'dark' | 'light') => !breaksNeed(`${mode}-mode`, repo.getStyle(id)!, repo).broken;

describe('reading a constraint', () => {
  it.each([
    ['must support dark mode', ['dark-mode']], ['dark only', ['dark-mode']], ['Dark-only UI', ['dark-mode']], ['dark', ['dark-mode']],
    ['다크 모드 필수', ['dark-mode']], ['다크모드 지원', ['dark-mode']], ['어두운 톤', ['dark-mode']], ['ダークモード対応', ['dark-mode']],
    ['no-dark-only', ['light-mode']], ['dark-only palettes are not allowed', ['light-mode']], ['avoid dark backgrounds', ['light-mode']],
    ['다크 모드 제외', ['light-mode']], ['다크 전용은 안 됨', ['light-mode']], ['밝은 화면', ['light-mode']], ['ダークモードのみは不可', ['light-mode']],
    ['light and dark mode', ['dark-mode', 'light-mode']], ['라이트/다크 모드 모두 지원', ['dark-mode', 'light-mode']], ['ライトモードとダークモードの両方', ['dark-mode', 'light-mode']],
    ['dark mode only, no light mode', ['dark-mode']], ['라이트 모드 없이 다크 모드만', ['dark-mode']],
    ['다크 모드가 없으면 안 됨', ['dark-mode']], ['ダークモードがないと困る', ['dark-mode']],
    ['dark mode is optional', []], ['다크 모드는 선택 사항', []], ['ダークモード不要', []],
  ] as const)('color mode: %s', (text, expected) => expect(readConstraint(text)).toEqual({ needs: expect.arrayContaining([...expected]), unread: [] }));

  it.each([
    ['reduced-motion-required', ['Respect reduced motion', 'motion-sensitive users', '동작 줄이기', '애니메이션 최소화', '動きを減らす', 'アニメーションを控えめに']],
    ['high-contrast-required', ['high contrast', '4.5:1 contrast ratio', '고대비', '충분한 명도 대비', 'ハイコントラスト']],
    ['keyboard-first', ['fully keyboard navigable', '키보드로 조작 가능', 'キーボード操作']],
    ['no-decoration', ['No decorative elements', '장식 없이', '装飾なし']],
  ] as const)('%s in English, Korean and Japanese', (need, texts) => {
    for (const text of [need, ...texts]) expect(needs(text), text).toEqual([need]);
  });

  it('reads each clause alone and leaves unrelated constraints unread', () => {
    expect(needs('다크 모드 필수, 애니메이션 불필요')).toEqual(['dark-mode']);
    expect(needs('Dark mode required, reduced motion')).toEqual(['dark-mode', 'reduced-motion-required']);
    for (const text of ['no dark patterns', '다크 패턴 금지', 'ダークパターン禁止', 'lightweight bundle', 'WCAG AA', '한국어 카피', '日本語コピー', 'single index.html with inline CSS/JS']) {
      expect(readConstraint(text), text).toEqual({ needs: [], unread: [text] });
    }
  });

  it('hands back a clause with a word it does not know instead of guessing', () => {
    for (const text of ['No animation libraries', '다크 모드 전환 시 깜빡임 없음', 'Do not reduce motion', '모션은 빼놓을 수 없음', 'On-screen keyboard must not cover inputs', 'No keyboard shortcuts', 'dark blue brand color']) {
      expect(readConstraint(text), text).toEqual({ needs: [], unread: [text] });
    }
    expect(readConstraint('Dark mode, WCAG AA, Korean copy')).toEqual({ needs: ['dark-mode'], unread: ['WCAG AA', 'Korean copy'] });
  });

  it('lets a refusal govern the list it is in, except a clause that says what it wants', () => {
    for (const text of ['No gradients, shadows, dark backgrounds', '그라디언트, 어두운 배경, 그림자 금지', 'No pure black in dark mode']) expect(readConstraint(text), text).toEqual({ needs: [], unread: [text] });
    expect(readConstraint('No purple gradients, dark mode required')).toEqual({ needs: ['dark-mode'], unread: ['No purple gradients'] });
  });

  it('leaves a bare subject unread beside a clause it does not understand, because that clause may refuse it', () => {
    for (const text of ['Dark backgrounds and gradients should be avoided', 'I hate neon, dark themes', 'Out of scope: i18n, reduced motion', '어두운 배경, 네온은 싫어요', '暗い背景、ネオンはやめてください', 'Dark mode, no purple gradients']) {
      expect(readConstraint(text), text).toEqual({ needs: [], unread: [text] });
    }
    expect(readConstraint('Dark mode required, no purple gradients')).toEqual({ needs: ['dark-mode'], unread: ['no purple gradients'] });
    expect(readConstraint('네온, 어두운 배경 금지')).toEqual({ needs: ['light-mode'], unread: ['네온'] });
  });

  it('takes "light" for a color mode only when it names a mode', () => {
    for (const text of ['Light and fast', 'Light use of color', '밝은 색상 사용']) expect(needs(text), text).toEqual([]);
  });

  it('counts refusals, so refusing to do without something asks for it', () => {
    for (const text of ['Never ship without dark mode', "Don't forget dark mode", '다크 모드가 없으면 안 됨', 'ダークモードがないと困る']) expect(needs(text), text).toEqual(['dark-mode']);
  });

  it('has a reader for every constraint the catalog maps to risks', () => {
    const colorMode = 'no-dark-only'; // judged by the style's moods and contract instead of a risk label
    expect(repo.ontology.constraintMappings.map((m) => m.constraint).filter((c) => c !== colorMode).sort()).toEqual([...RISK_NEEDS].sort());
    expect(needs(colorMode)).toEqual(['light-mode']);
  });
});

describe('color modes in a recommendation', () => {
  it.each(['must support dark mode', 'dark only', '다크 모드 필수', 'ダークモード対応'])('%s puts a style with a dark mode first', (constraint) => {
    const { candidates } = run({ constraints: [constraint] });
    expect(has(candidates[0]!.styleId, 'dark')).toBe(true);
  });

  it('lowers a style without the mode and says why, but does not reject it', () => {
    const top = (constraints: string[]) => run({ productDescription: 'Luxury watch brand homepage', productType: 'brand-portfolio', constraints });
    const [plain, light] = [top([]), top(['light mode required'])];
    const score = (r: typeof plain, id: string) => r.candidates.find((c) => c.styleId === id)?.score;
    expect(light.rejected.map((r) => r.styleId)).toEqual(plain.rejected.map((r) => r.styleId));
    expect(score(plain, 'midnight-noir')).toBeGreaterThan(score(plain, 'glass-orbit')!);
    expect(score(light, 'midnight-noir') ?? 0).toBeLessThan(score(light, 'glass-orbit')!);
    // The website shows glass-orbit dark, but one of its moods is light.
    expect(score(light, 'glass-orbit')).toBe(score(plain, 'glass-orbit'));
    const sepia = run({ constraints: ['light mode required'], productDescription: 'Terminal-like developer console for ops teams, dark product screenshots' });
    for (const candidate of sepia.candidates.filter((c) => !has(c.styleId, 'light'))) expect(candidate.cautions.join(' ')).toContain('color mode');
  });

  it('counts the mode fully beside other constraints, and reports the ones it could not use', () => {
    const result = run({ constraints: ['dark mode required', 'WCAG AA', 'Korean copy', 'keyboard-first'] });
    expect(has(result.candidates[0]!.styleId, 'dark')).toBe(true);
    expect(result.resolvedContext.missingInformation.filter((m) => m.startsWith('constraint not used'))).toEqual([
      'constraint not used to rank styles, apply it while building: WCAG AA',
      'constraint not used to rank styles, apply it while building: Korean copy',
    ]);
  });

  it('keeps "no-dark-only" a request for a light mode', () => {
    expect(has(run({ constraints: ['no-dark-only'] }).candidates[0]!.styleId, 'light')).toBe(true);
  });

  it('reads a color mode from the description, unless a constraint states one', () => {
    const described = run({ productDescription: 'Analytics tool for ops teams, dark mode required' });
    expect(has(described.candidates[0]!.styleId, 'dark')).toBe(true);
    expect(described.resolvedContext.assumptions).toContain('color mode inferred as dark-mode (from "dark mode required")');
    for (const about of ['Chrome extension that adds dark mode to any website', 'Night mode camera app', 'A light version of our CRM', '라이트 노벨 서점']) {
      expect(run({ productDescription: about }).resolvedContext.assumptions.join(' '), about).not.toContain('color mode');
    }
    for (const about of ['Clinic site. Dark backgrounds and gradients should be avoided.', '다크 모드가 필수인 것은 아닌 블로그', 'ダークモードが必須のわけではないブログ']) {
      expect(run({ productDescription: about }).resolvedContext.assumptions.join(' '), about).not.toContain('color mode');
    }
    const unclear = run({ productDescription: '분석 대시보드, 다크 모드' }).resolvedContext;
    expect(unclear.assumptions.join(' ')).not.toContain('color mode');
    expect(unclear.missingInformation.join(' ')).toContain('the description names "다크 모드"');
    expect(run({ productDescription: '분석 대시보드, 다크 모드', constraints: ['다크 모드 필수'] }).resolvedContext.missingInformation.join(' ')).not.toContain('color mode');
    const overruled = run({ productDescription: 'Analytics tool with a dark theme', constraints: ['light mode only'] });
    expect(has(overruled.candidates[0]!.styleId, 'light')).toBe(true);
  });

  it('rejects the same styles for a Korean or Japanese accessibility constraint as for the English one', () => {
    const rejected = (constraint: string) => run({ constraints: [constraint] }).rejected.filter((r) => r.reasonCodes.includes('ACCESSIBILITY_CONFLICT')).map((r) => r.styleId);
    expect(rejected('reduced motion').length).toBeGreaterThan(0);
    expect(rejected('동작 줄이기')).toEqual(rejected('reduced motion'));
    expect(rejected('動きを減らす')).toEqual(rejected('reduced motion'));
    expect(rejected('고대비')).toEqual(rejected('high contrast'));
  });

  it('judges a mode by the moods: nearly every style can be light or dark', () => {
    const never = (mode: 'dark' | 'light') => repo.allStyles().filter((s) => !has(s.id, mode)).map((s) => s.id);
    expect(never('dark')).toEqual(['risograph-print']);
    expect(never('light')).toHaveLength(9);
  });
});
