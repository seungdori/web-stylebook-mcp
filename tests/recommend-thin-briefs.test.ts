// A brief with little to go on ties many styles. They used to be listed by id, so a dentist, a hotel and a donation page
// all got bento-bloom. The tie now goes to the styles that commit least (motion, upkeep, a loud tone, a dark-only page)
// and varies with the brief among those.
import { describe, expect, it } from 'vitest';
import { CatalogRepository } from '../src/catalog/repository.js';
import { recommendDesignDirection } from '../src/recommendation/index.js';
import { normalizeContext } from '../src/recommendation/normalize-context.js';
import type { ProductContext } from '../src/recommendation/types.js';

const repo = CatalogRepository.load();
const recommend = (productDescription: string, extra: Partial<ProductContext> = {}) => recommendDesignDirection({ productDescription, ...extra }, repo);
const first = (text: string, extra: Partial<ProductContext> = {}) => recommend(text, extra).candidates[0]!.styleId;
const role = (text: string, extra: Partial<ProductContext> = {}) => normalizeContext({ productDescription: text, ...extra }, repo).pageRole?.value;

const THIN = [
  '동네 치과 홈페이지', '교회 홈페이지', '꽃집 홈페이지', '이삿짐 센터 홈페이지', '세무사 사무소 홈페이지', '결혼식 청첩장', '웹툰 플랫폼', '유기견 보호소 기부 페이지',
  'Dental clinic website', 'Church website', 'Wedding invitation', 'Donation page for an animal shelter', '歯科医院のホームページ', '結婚式の招待状',
];

describe('briefs with little to go on', () => {
  it('put a style first that commits to little', () => {
    for (const brief of THIN) {
      const f = repo.getStyle(first(brief))!;
      expect([f.recommendationFacets.motionIntensity, f.recommendationFacets.maintenanceComplexity, f.recommendationFacets.continuousSpectacle], brief).toEqual(['low', 'low', false]);
      expect(f.recommendationFacets.tones.filter((tone) => tone === 'bold' || tone === 'experimental'), brief).toEqual([]);
      expect(f.visualContract!.modes.light, brief).toBeDefined();
    }
  });

  it('do not all get the same style, and the same brief always gets the same one', () => {
    const winners = THIN.map((brief) => first(brief));
    expect(new Set(winners).size).toBeGreaterThanOrEqual(4);
    expect(THIN.map((brief) => first(`  ${brief.toUpperCase().replace(/ /g, '  ')} `))).toEqual(winners);
    expect(THIN.map((brief) => first(brief, { candidateLimit: 1, locale: 'ja' }))).toEqual(winners);
  });

  it('say which inputs would separate the tie', () => {
    const { guidance } = recommend('Wedding invitation');
    expect(guidance).toContain('call again with tone, productType, primaryTasks');
    expect(recommend('결혼식 청첩장', { locale: 'ko', tone: ['calm'] }).guidance).not.toContain('tone, productType');
  });

  it('never let the tie order beat a higher score', () => {
    const { candidates } = recommend('Luxury watch brand', { candidateLimit: 10 });
    expect(candidates.map((c) => c.score)).toEqual(candidates.map((c) => c.score).sort((a, b) => b - a));
  });
});

describe('the same use case in three languages', () => {
  it.each([
    ['Luxury watch brand', '명품 시계 브랜드', '高級時計ブランド'],
    ['Yoga studio website', '요가 스튜디오 웹사이트', 'ヨガスタジオのウェブサイト'],
    ['Boutique hotel homepage', '부티크 호텔 홈페이지', 'ブティックホテルのホームページ'],
  ])('%s / %s / %s get the same first style', (...briefs) => {
    expect(new Set(briefs.map((brief) => first(brief))).size).toBe(1);
  });

  it.each([
    ['marketing-landing', ['Homepage for a law firm', 'About page for a studio', 'Dental clinic website', '회사 소개 페이지', '치과 홈페이지', '브랜드 웹사이트', '会社の紹介ページ', '歯科医院のホームページ']],
    ['app-promo', ['App landing page for a habit tracker', '가계부 앱 소개 페이지', '앱 랜딩페이지', 'アプリの紹介ページ']],
    ['pricing', ['Compare plans', 'Pricing page', '요금제 비교', '요금 안내 페이지', '料金プラン']],
    ['product-detail', ['Product detail page for a kettle', '주전자 상세페이지', '商品ページ']],
    ['signup', ['Signup form', '회원가입 화면', '新規登録ページ']],
    ['dashboard', ['Admin panel for a warehouse', '쇼핑몰 관리자 페이지', '在庫の管理画面']],
    ['data-table', ['Order list screen', '주문 목록 화면', '注文の一覧画面']],
    ['settings', ['Notification settings', '알림 설정', '通知設定']],
    ['docs', ['API reference', '개발자 문서', '開発者向けドキュメント']],
    ['blog-article', ['News article', '뉴스 기사', 'ニュース記事']],
    ['portfolio', ['Personal website of an illustrator', '디자이너 포트폴리오', 'デザイナーのポートフォリオ']],
    ['restaurant-local', ['Cafe website', '동네 빵집 홈페이지', '카페 소개 페이지', 'カフェのホームページ']],
  ] as const)('reads the page role %s', (expected, briefs) => {
    for (const brief of briefs) expect(role(brief), brief).toBe(expected);
  });

  it('lets the named page win over the content it lists', () => {
    expect(role('Marketing landing page with a plan comparison, a pricing table and an admin console preview')).toBe('marketing-landing');
    expect(role('요금제 비교와 관리자 페이지 미리보기가 있는 랜딩페이지')).toBe('marketing-landing');
  });

  it('leaves names other pages share unread', () => {
    for (const brief of ['商品登録画面', '보험 가입 화면', '여행 가이드 페이지', '観光ガイドページ', '채용 공고 상세 페이지', '求人詳細ページ']) expect(role(brief), brief).toBeUndefined();
  });

  it('does not take a site that is only mentioned for the page itself', () => {
    for (const brief of ['Website builder', 'Website analytics for shop owners', '사이트 분석 도구', 'A team chat product']) expect(role(brief), brief).toBeUndefined();
  });

  it('judges an unknown business by its own site, not as a campaign, and a known product as before', () => {
    const own = normalizeContext({ productDescription: '치과 홈페이지' }, repo);
    expect([own.pageProductType, own.density.source, own.usageFrequency.source]).toEqual([undefined, 'default', 'default']);
    expect(normalizeContext({ productDescription: '회의록 요약 서비스 홈페이지', productType: 'operational-saas' }, repo).pageProductType).toBe('campaign');
    expect(normalizeContext({ productDescription: '치과', pageRole: 'marketing-landing' }, repo).pageProductType).toBe('campaign');
  });
});
