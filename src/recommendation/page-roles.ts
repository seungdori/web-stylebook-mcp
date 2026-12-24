import type { Density, ProductType, UsageFrequency } from '../types.js';

/**
 * What the page or screen being built does, separate from what the product is. A marketing landing page for an
 * operational SaaS product is read once by a prospective buyer, not all day by an operator, so the product type alone
 * set the wrong density and usage (2026-11-25 design-quality plan, 5.1).
 */
export const PAGE_ROLES = [
  'marketing-landing', 'app-promo', 'product-detail', 'pricing', 'signup', 'dashboard',
  'data-table', 'settings', 'docs', 'blog-article', 'portfolio', 'restaurant-local',
] as const;
export type PageRole = (typeof PAGE_ROLES)[number];

/** What a visitor mainly does on a page: weigh up what is offered, do a task, or read and look things up. */
export const PAGE_KINDS = ['present', 'operate', 'read'] as const;
export type PageKind = (typeof PAGE_KINDS)[number];

export const PAGE_KIND_OF: Readonly<Record<PageRole, PageKind>> = {
  'marketing-landing': 'present', 'app-promo': 'present', 'product-detail': 'present', pricing: 'present',
  portfolio: 'present', 'restaurant-local': 'present',
  signup: 'operate', dashboard: 'operate', 'data-table': 'operate', settings: 'operate',
  docs: 'read', 'blog-article': 'read',
};

export interface PageRoleProfile {
  /** Used when the caller states no density. */
  density: Density;
  /** Used when the caller states no usage frequency. */
  usageFrequency: UsageFrequency;
  /** The product type whose job this page does, when it is not the product's own, e.g. a landing page does a campaign's. */
  productType?: Exclude<ProductType, 'other'>;
  /**
   * Phrases that name the page in a brief (en/ko/ja). Single words that also describe a product feature ("settings",
   * "pricing") are left out, so a dashboard brief that lists a settings panel is not read as a settings page.
   */
  aliases: readonly string[];
  /**
   * Phrases that only suggest the page: its content ("compare plans") or a whole site ("homepage"). Read when no alias
   * of any role is in the brief, so a landing page with a plan comparison stays a landing page.
   */
  hints?: readonly string[];
}

/**
 * A changelog page reads like docs. It is not a hint, because it often comes with the page being built ("homepage with a
 * changelog page"): it counts when the brief names no other page, or when the other page only says whose changelog it is.
 */
export const CHANGELOG_PAGE = new RegExp([
  '(?<![a-z])(?:change[-\\s]?log|release[-\\s]notes?)\\s+page(?![a-z])',
  '(?:변경\\s*(?:로그|이력|내역)|체인지로그|릴리[스즈]\\s*노트|패치\\s*노트|업데이트\\s*(?:내역|노트))\\s*페이지',
  '(?:更新履歴|変更履歴|リリースノート|チェンジログ|アップデート情報)の?ページ',
].join('|'));

const each = (names: readonly string[], sites: readonly string[]) => names.flatMap((name) => sites.map((site) => `${name}${site}`));
const VENUE_SITES = [
  ...each(['restaurant', 'cafe', 'café', 'coffee shop', 'bakery', 'bistro', 'bar'], [' website', ' site', ' homepage', ' home page', ' page']),
  ...each(['식당', '레스토랑', '음식점', '카페', '빵집', '베이커리', '주점', '이자카야'], [' 홈페이지', ' 웹사이트', ' 사이트', ' 소개 페이지']),
  ...each(['レストラン', 'カフェ', '飲食店', '食堂', '喫茶店', 'ベーカリー', 'パン屋', '居酒屋'], ['のホームページ', 'ホームページ', 'のウェブサイト', 'のサイト', 'サイト', 'の紹介ページ']),
];

/** Names of a whole site. Its first page is a marketing page, but only a known product's site also sells like a campaign. */
export const SITE_NAMES: readonly string[] = [
  'homepage', 'home page', 'company website', 'company site', 'corporate website', 'corporate site', 'business website', 'brand website', 'brand site',
  '홈페이지', '회사 사이트', '회사 웹사이트', '기업 사이트', '브랜드 사이트', '브랜드 웹사이트',
  'ホームページ', 'コーポレートサイト', '企業サイト', '会社サイト', 'ブランドサイト',
];

export const PAGE_ROLE_PROFILES: Readonly<Record<PageRole, PageRoleProfile>> = {
  'marketing-landing': {
    density: 'low', usageFrequency: 'one-off', productType: 'campaign',
    aliases: [
      'landing page', 'marketing page', 'marketing site', 'marketing website', 'launch page', 'promo page', 'promotion page', 'campaign page', 'about page', 'about us page', 'company page',
      '랜딩 페이지', '마케팅 페이지', '소개 페이지', '홍보 페이지', '프로모션 페이지', '이벤트 페이지', '출시 페이지', '캠페인 페이지',
      'ランディングページ', 'マーケティングページ', '紹介ページ', 'キャンペーンページ', 'プロモーションページ', '告知ページ',
    ],
    hints: SITE_NAMES,
  },
  'app-promo': {
    density: 'low', usageFrequency: 'one-off', productType: 'campaign',
    aliases: ['app landing page', 'app promo page', 'app download page', 'app marketing page', '앱 소개 페이지', '앱 홍보 페이지', 'アプリ紹介ページ', 'app introduction page', '앱 랜딩 페이지', '앱 다운로드 페이지', '앱 마케팅 페이지', 'アプリの紹介ページ', 'アプリのランディングページ', 'アプリランディングページ'],
    hints: ['app website', '앱 홈페이지', '앱 소개 사이트', 'アプリの公式サイト'],
  },
  'product-detail': {
    density: 'medium', usageFrequency: 'occasional', productType: 'commerce',
    aliases: ['product detail page', 'product page', 'pdp', '상품 상세 페이지', '상품 상세', '商品詳細ページ', '商品詳細', 'item page', '상품 페이지', '제품 상세 페이지', '제품 페이지', '상세페이지', '商品ページ', '製品ページ', '製品詳細ページ'],
    hints: ['product details', '제품 상세', '製品詳細'],
  },
  pricing: {
    density: 'medium', usageFrequency: 'occasional', productType: 'campaign',
    aliases: ['pricing page', '가격 페이지', '요금제 페이지', '料金ページ', 'plans page', 'plan comparison page', 'pricing comparison page', '요금 페이지', '요금 안내 페이지', '요금제 비교 페이지', '가격 안내 페이지', '価格ページ', '料金プランページ', '料金比較ページ'],
    hints: ['pricing comparison', 'plan comparison', 'compare plans', 'compare pricing', 'pricing table', 'plans and pricing', '요금제 비교', '요금 비교', '가격 비교표', '요금 안내', '요금표', '가격표', '플랜 비교', '料金比較', '料金プラン', 'プラン比較', '料金表', '価格表'],
  },
  signup: {
    density: 'low', usageFrequency: 'one-off',
    aliases: ['signup page', 'sign-up page', 'sign up page', 'registration page', '회원가입 페이지', '회원가입 화면', '가입 페이지', '登録ページ', '会員登録', 'signup form', 'sign-up form', 'sign up form', 'signup screen', 'registration form', 'create account page', '회원가입 폼', '회원가입 양식', '会員登録画面', '新規登録ページ', '新規登録画面', 'アカウント登録画面', 'ユーザー登録画面'],
    hints: ['회원가입', '新規登録', 'アカウント作成'],
  },
  dashboard: {
    density: 'high', usageFrequency: 'daily',
    aliases: ['dashboard', '대시보드', 'ダッシュボード', '관리자 화면', '현황판'],
    hints: ['admin panel', 'admin console', 'admin page', 'control panel', 'back office', '관리자 페이지', '관리자 콘솔', '백오피스', '관제 화면', '管理画面', '管理コンソール', '管理者ページ'],
  },
  'data-table': {
    density: 'high', usageFrequency: 'daily',
    aliases: ['data table page', 'admin table', 'data grid', '데이터 표 화면', '관리자 목록 화면', 'データテーブル', 'table screen', 'list screen', '목록 화면', '목록 페이지', '리스트 화면', '一覧画面', '一覧ページ', 'リスト画面'],
    hints: ['data table', 'table view', 'list view', '데이터 표', 'データ表'],
  },
  settings: {
    density: 'medium', usageFrequency: 'occasional',
    aliases: ['settings page', 'settings screen', 'account settings', '설정 화면', '설정 페이지', '계정 설정', '設定画面', 'アカウント設定', 'preferences page', 'preferences screen', 'profile settings page', '환경 설정 화면', '환경설정 화면', '프로필 설정 화면', '알림 설정 화면', '設定ページ', '環境設定画面'],
    hints: ['notification settings', 'profile settings', '환경 설정', '프로필 설정', '알림 설정', '環境設定', 'プロフィール設定', '通知設定'],
  },
  docs: {
    density: 'medium', usageFrequency: 'occasional', productType: 'documentation',
    aliases: ['docs page', 'documentation page', 'documentation site', 'docs site', 'getting started page', '문서 사이트', '문서 페이지', 'ドキュメントサイト', 'ドキュメントページ', 'api reference page', 'getting started guide', 'developer docs site', '시작 가이드 페이지', '사용 가이드 페이지', '이용 가이드 페이지', '도움말 페이지', '利用ガイドページ', 'ヘルプページ'],
    hints: ['developer docs', 'developer documentation', 'api docs', 'api documentation', 'api reference', '개발자 문서', 'api 문서', 'api 레퍼런스', '기술 문서', '시작 가이드', '開発者向けドキュメント', 'apiドキュメント', 'apiリファレンス', '技術ドキュメント', 'スタートガイド'],
  },
  'blog-article': {
    density: 'low', usageFrequency: 'occasional', productType: 'content-editorial',
    aliases: ['blog post', 'blog article', 'article page', '블로그 글', '블로그 게시물', '기사 페이지', 'ブログ記事', 'news article page', 'essay page', '블로그 포스트', '블로그 포스팅', '아티클 페이지', '칼럼 페이지', '記事ページ', 'コラムページ'],
    hints: ['news article', '뉴스 기사', 'ニュース記事'],
  },
  portfolio: {
    density: 'low', usageFrequency: 'one-off', productType: 'portfolio',
    aliases: ['portfolio site', 'portfolio page', 'portfolio website', '포트폴리오 사이트', '포트폴리오 페이지', 'ポートフォリオサイト', 'personal website', 'personal site', '개인 홈페이지', '개인 웹사이트', '개인 사이트', '포트폴리오 웹사이트', '포트폴리오 홈페이지', '個人サイト', '個人ホームページ', 'ポートフォリオページ'],
    hints: ['designer portfolio', 'design portfolio', 'developer portfolio', 'photography portfolio', 'photographer portfolio', '디자이너 포트폴리오', '개발자 포트폴리오', '사진작가 포트폴리오', '작가 포트폴리오', 'デザイナーのポートフォリオ', '開発者のポートフォリオ', '写真家のポートフォリオ'],
  },
  'restaurant-local': {
    density: 'low', usageFrequency: 'occasional',
    aliases: VENUE_SITES,
  },
};
