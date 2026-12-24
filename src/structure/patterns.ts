import type { LocalizedText } from '../types.js';
import type { CriterionDef, GlobalPatternDef, GlobalPatternId } from './types.js';

/** Detection thresholds; the criteria text below and the detectors read the same numbers. */
export const T = {
  blobMinBlurPx: 24,
  blobMinRoundPercent: 40,
  blobMinSizePx: 120,
  stackSubMinWords: 6,
  photoMinWidthPx: 480,
  logoMinItems: 4,
  logoMaxWords: 3,
  claimMaxWords: 16,
  bandMaxWords: 45,
  cardsMin: 3,
  cardHeadingMaxWords: 8,
  cardBlurbMinWords: 4,
  cardBlurbMaxWords: 60,
  quotesMin: 2,
  dotsMin: 3,
  bannerHeadingMaxWords: 12,
  bannerParagraphMaxWords: 30,
  skeletonMinSections: 3,
  photoMinPx: 120,
} as const;

const t = (en: string, ko: string, ja: string): LocalizedText => ({ en, ko, ja });

const CENTERED_HEADING: CriterionDef = {
  id: 'centered-heading',
  text: "The opening's headline (its h1, or the first h2 or h3 when the page has no visible h1; a visually hidden brand h1 does not count) is center-aligned: text-align center (own or inherited), or a centered flex column or grid.",
};

export const GLOBAL_PATTERNS: readonly GlobalPatternDef[] = [
  {
    id: 'gradient-blob-hero',
    severity: 'major',
    scope: 'opening',
    name: t('Centered hero over a gradient blob', '그라디언트 얼룩 위의 가운데 정렬 히어로', 'グラデーションの塊に重ねた中央揃えヒーロー'),
    description: t(
      'The opening centers its headline over a blurred, decorative gradient shape that says nothing about the product.',
      '첫 화면이 제품과 상관없는 흐린 장식용 그라디언트 도형 위에 제목을 가운데 정렬합니다.',
      '冒頭で、製品と無関係なぼかした装飾グラデーションの上に見出しを中央揃えで置いています。',
    ),
    replace: t(
      "Rebuild the opening around the product's own object, and delete the blob instead of recoloring it.",
      '첫 화면을 제품 자체의 대상 중심으로 다시 짜세요. 얼룩은 색만 바꾸지 말고 지우세요.',
      '冒頭を製品そのものの対象を中心に組み直してください。塊は色を変えるのではなく削除してください。',
    ),
    antiPatternIds: ['formulaic-opening', 'generic-saas'],
    auditCheckIds: ['avoid-formulaic-opening', 'opening-demonstrates-product', 'avoid-generic-saas'],
    criteria: [
      CENTERED_HEADING,
      {
        id: 'decorative-gradient-shape',
        text: `Inside the opening, an element with no text, or a ::before/::after (the opening's own included), has a gradient or saturated fill blurred ≥ ${T.blobMinBlurPx}px by its own filter or a wrapper's (an inline SVG counts when its shapes are filled with url(#…) pointing at a linear or radial gradient, or with a saturated colour), or a radial gradient on a shape ≥ ${T.blobMinSizePx}px that is rounded ≥ ${T.blobMinRoundPercent}% or clipped to a polygon, circle, or ellipse, or is an image marked as decoration (empty alt or aria-hidden) and named as a blob, gradient, glow, aurora, orb, mesh, or bokeh that is blurred ≥ ${T.blobMinBlurPx}px or ≥ ${T.blobMinSizePx}px. It or a wrapper between it and the opening is absolutely positioned, aria-hidden, role presentation, pointer-events none, or behind content (z-index < 0); a fixed full-page field does not count.`,
      },
    ],
  },
  {
    id: 'centered-stack-hero',
    severity: 'major',
    scope: 'opening',
    name: t('All-text centered stack', '텍스트만 가운데로 쌓은 첫 화면', 'テキストだけを中央に積んだ冒頭'),
    description: t(
      'The opening is an eyebrow, headline, subline, and button stack centered on the page with no product visual: the default AI opening.',
      '첫 화면이 제품 시각 자료 없이 작은 머리글·제목·부제·버튼을 가운데에 쌓은 형태입니다. AI가 기본으로 만드는 첫 화면입니다.',
      '冒頭が、製品のビジュアルなしにアイブロウ・見出し・サブコピー・ボタンを中央に積んだ形です。AIが既定で作る冒頭です。',
    ),
    replace: t(
      "Lead with the product's object or first action instead of a centered stack, and keep the copy to a headline, one short line, and one action.",
      '가운데로 쌓는 대신 제품의 대상이나 첫 동작을 앞세우고, 문구는 제목 1개·짧은 문장 1줄·동작 1개로 줄이세요.',
      '中央に積み上げる代わりに、製品の対象か最初の操作を先頭に置き、文言は見出し1つ・短い1行・操作1つに絞ってください。',
    ),
    antiPatternIds: ['formulaic-opening'],
    auditCheckIds: ['avoid-formulaic-opening', 'opening-demonstrates-product'],
    supersededBy: ['gradient-blob-hero'],
    criteria: [
      CENTERED_HEADING,
      {
        id: 'copy-stack',
        text: `The opening holds the headline, a paragraph of ≥ ${T.stackSubMinWords} words, and at least one call to action, plus an eyebrow (short text before the headline) or a second call to action.`,
      },
      {
        id: 'no-product-visual',
        text: 'The opening contains no image, picture, video, canvas, iframe, form control, table, code block, or SVG larger than an icon, and no hand-built mock: a block apart from the copy with ≥ 10 elements, or a figure, role="img", or aria-labelled block with ≥ 3. Decoration does not count as either: something aria-hidden or presentational that is also laid out of flow or behind content, or an empty-alt image behind content, unclickable, or blurred. An aria-hidden demo in the flow beside the copy still counts.',
      },
    ],
  },
  {
    id: 'stock-photo-hero',
    severity: 'major',
    scope: 'opening',
    name: t('Stock-photo hero', '스톡 사진 히어로', 'ストック写真のヒーロー'),
    description: t(
      "The opening's main visual is a stock or placeholder photograph instead of the product's own artifact.",
      '첫 화면의 주요 시각 자료가 제품 자체의 결과물이 아니라 스톡 사진이나 자리표시 이미지입니다.',
      '冒頭の主要ビジュアルが、製品自身の成果物ではなくストック写真やプレースホルダー画像です。',
    ),
    replace: t(
      "Show the product's real artifact (its interface, output, or subject); with no real image, use a type- or data-led opening.",
      '제품의 실제 결과물(화면·출력물·대상)을 보여 주세요. 실제 이미지가 없으면 글자나 데이터로 첫 화면을 여세요.',
      '製品の実際の成果物(画面・出力・対象)を見せてください。実画像がなければ、文字やデータで冒頭を始めてください。',
    ),
    antiPatternIds: ['formulaic-opening', 'proof-free-polish'],
    auditCheckIds: ['opening-demonstrates-product', 'avoid-formulaic-opening'],
    criteria: [
      {
        id: 'stock-source',
        text: 'An img, picture, or source src/srcset, or a CSS background url, in the opening is served by a stock or placeholder host (Unsplash, Pexels, Pixabay, Shutterstock, iStock, Getty Images, Adobe Stock, Freepik, Depositphotos, Dreamstime, 123RF, picsum.photos, placehold.co, placeholder.com, randomuser.me, and similar), directly or through an image optimizer or CDN (a url=, src=, image=, or u= parameter, as in Next.js /_next/image, or an absolute URL inside the path), or its file name or alt text names a stock source.',
      },
      {
        id: 'dominant-media',
        text: `That image is the opening's dominant visual: declared width ≥ ${T.photoMinWidthPx}px or ≥ 50%, object-fit cover, absolutely filling the section, or the section's own background image.`,
      },
      {
        id: 'credited-source',
        text: "When the page names the photo's stock site (its name in visible text, as in \"Photo by … on Unsplash\", or a link to the site), the finding says so (credited), and what is left to judge is whether it shows the product's own place, material or use. Placeholder services are never credited.",
      },
    ],
  },
  {
    id: 'logo-strip',
    severity: 'major',
    scope: 'section',
    name: t('Logo strip', '로고 띠', 'ロゴの帯'),
    description: t(
      'A row of customer or partner logos used as borrowed credibility.',
      '고객사나 파트너 로고를 한 줄로 늘어놓아 신뢰를 빌려 오는 띠입니다.',
      '顧客やパートナーのロゴを一列に並べ、信頼を借りる帯です。',
    ),
    replace: t(
      "Remove it unless you have permission and a reason to name real customers; show proof a visitor can inspect instead (a real result, artifact, or named case).",
      '실제 고객을 밝힐 권한과 이유가 없다면 지우세요. 대신 방문자가 직접 확인할 수 있는 근거(실제 결과·결과물·이름이 있는 사례)를 보여 주세요.',
      '実際の顧客名を出す許可と理由がなければ削除してください。代わりに、訪問者が確かめられる根拠(実際の結果・成果物・名前のある事例)を見せてください。',
    ),
    antiPatternIds: ['fake-content', 'proof-free-polish', 'generic-saas'],
    auditCheckIds: ['avoid-fake-content', 'avoid-proof-free-polish', 'avoid-generic-saas'],
    criteria: [
      {
        id: 'logo-row',
        text: `A container holds ≥ ${T.logoMinItems} sibling items that are each one image, SVG, or picture (optionally wrapped in a link, list item, figure, or div) with ≤ ${T.logoMaxWords} words of text, laid out as one row (a flex row, or a grid with ≥ ${T.logoMinItems} or auto-fit columns) or as a looping marquee track.`,
      },
      {
        id: 'logo-cue',
        text: "At least one cue says the items are logos: 'logo' in alt, src, class, or aria-label; grayscale or opacity ≤ 0.8 on the items or the row; a looping animation; social-proof wording in the same band; or a heading that names organizations (customers, clients, partners, sponsors, backers, investors).",
      },
      {
        id: 'not-functional',
        text: 'The row is not inside navigation, is not footer social links, is not payment or app-store badges, and is not labelled as integrations.',
      },
    ],
  },
  {
    id: 'trusted-by-band',
    severity: 'major',
    scope: 'section',
    name: t('Generic “trusted by” band', '막연한 “○○가 신뢰하는” 띠', '漠然とした「○○に信頼されています」帯'),
    description: t(
      'A short band that claims popularity (“Trusted by 10,000+ teams”) without anything a visitor can check.',
      '확인할 수 있는 근거 없이 인기를 주장하는 짧은 띠입니다(예: “1만 개 팀이 신뢰”).',
      '確かめられる根拠なしに人気を主張する短い帯です(例:「1万チームが信頼」)。',
    ),
    replace: t(
      'Delete the claim; if real, attributable evidence exists, state it specifically next to the decision it supports.',
      '주장을 지우세요. 출처를 밝힐 수 있는 실제 근거가 있으면, 그 근거가 뒷받침하는 결정 옆에 구체적으로 쓰세요.',
      '主張を削除してください。出典を示せる実際の根拠があれば、それが支える判断の横に具体的に書いてください。',
    ),
    antiPatternIds: ['fake-content', 'unsupported-claim-as-established'],
    auditCheckIds: ['avoid-fake-content', 'avoid-unsupported-claim-as-established'],
    criteria: [
      {
        id: 'claim-text',
        text: `A text of ≤ ${T.claimMaxWords} words matches a generic social-proof claim: “trusted/used/loved/chosen/backed by” followed by a crowd (100 or more, a k or M unit, or N+), “thousands/millions”, or a generic group (teams, companies, brands, “the world’s …”), “as seen in/on”, “join N+ teams/companies/users”, “N+ teams use/trust …”, or the Korean and Japanese equivalents. A seat limit such as “used by 5 people” is not a claim; typographic quotes and apostrophes match their ASCII forms.`,
      },
      {
        id: 'band',
        text: `The claim sits in a short band (≤ ${T.bandMaxWords} words in its section, with no quotes or calls to action) or beside proof media: ≥ 3 images or SVGs not hidden with aria-hidden (logos, avatars; check-mark icons do not count), or a star or N/5 rating.`,
      },
    ],
  },
  {
    id: 'icon-feature-grid',
    severity: 'major',
    scope: 'section',
    name: t('Icon feature cards', '아이콘 기능 카드', 'アイコン付き機能カード'),
    description: t(
      'Three or more look-alike cards, each an icon, a short title, and a blurb: the 3-up feature grid of the SaaS template.',
      '아이콘·짧은 제목·설명문으로 된 비슷한 카드 3개 이상입니다. SaaS 템플릿의 3열 기능 그리드입니다.',
      'アイコン・短いタイトル・説明文でできた似たカードが3枚以上並びます。SaaSテンプレートの3列機能グリッドです。',
    ),
    replace: t(
      "Show how the product works instead (a sequence, a comparison, or the real interface); keep an icon only where it speeds recognition.",
      '대신 제품이 어떻게 동작하는지 보여 주세요(순서·비교·실제 화면). 아이콘은 알아보는 속도를 높일 때만 남기세요.',
      '代わりに製品の動き方(手順・比較・実際の画面)を見せてください。アイコンは認識を速める場合だけ残してください。',
    ),
    antiPatternIds: ['generic-saas', 'decorative-iconography'],
    auditCheckIds: ['avoid-generic-saas', 'avoid-decorative-iconography'],
    criteria: [
      { id: 'card-row', text: `A container has ≥ ${T.cardsMin} sibling cards with the same structure, laid out as a row or a grid.` },
      {
        id: 'icon-title-blurb',
        text: `Each card starts with an icon (an SVG ≤ 64px, an icon-font glyph, an icon image, or a lone emoji) before or at the start of a heading or term of ≤ ${T.cardHeadingMaxWords} words (as in \`<dt><svg/>Title</dt>\`), followed by a blurb of ${T.cardBlurbMinWords}–${T.cardBlurbMaxWords} words.`,
      },
      { id: 'not-media-or-steps', text: 'The cards are not led by a photo, a screenshot, or a round named portrait, and their headings are not step numbers.' },
    ],
  },
  {
    id: 'testimonial-carousel',
    severity: 'major',
    scope: 'section',
    name: t('Testimonial carousel', '후기 캐러셀', 'お客様の声カルーセル'),
    description: t(
      'Rotating customer quotes, usually unverifiable and auto-advancing.',
      '고객 후기가 돌아가며 바뀌는 슬라이더입니다. 대개 확인할 수 없고 자동으로 넘어갑니다.',
      '顧客の声が切り替わるスライダーです。多くは確かめられず、自動で進みます。',
    ),
    replace: t(
      'Show one or two real, attributed quotes statically beside the claim they support, or remove the section; never invent testimonials.',
      '실제 출처가 있는 후기 1~2개를 그 후기가 뒷받침하는 주장 옆에 고정해서 보여 주세요. 없으면 섹션을 지우세요. 후기를 지어내지 마세요.',
      '出典のある実際の声を1〜2件、それが支える主張の横に固定して見せるか、セクションを削除してください。声を捏造しないでください。',
    ),
    antiPatternIds: ['fake-content', 'generic-saas'],
    auditCheckIds: ['avoid-fake-content', 'avoid-generic-saas'],
    criteria: [
      {
        id: 'quotes',
        text: `The section holds ≥ ${T.quotesMin} rendered quote items: blockquote or q, a figure with a figcaption and quoted text, or an element whose class or id has the word testimonial, review, or quote and holds no other quote item (so a section named "testimonials" counts its quotes, and "template-preview" is not a review).`,
      },
      {
        id: 'carousel',
        text: `It has rendered carousel mechanics: a carousel, slider, swiper, splide, slick, glide, embla, keen, flickity, owl, or marquee class, id, or data attribute; aria-roledescription carousel or slide; a horizontal scroll-snap track; two previous/next controls (a lone ‹ › arrow, an icon button labelled prev, previous, or next, or a short label that also names a slide, testimonial, quote, or review); ≥ ${T.dotsMin} slide dots (empty buttons, or buttons labelled as a slide); or a looping animation on the track. Controls labelled as pages, or inside a pagination container (labelled as pages, or named pagination or pager), page through a list and are not carousel controls.`,
      },
    ],
  },
  {
    id: 'closing-cta-banner',
    severity: 'minor',
    scope: 'section',
    name: t('Generic closing CTA banner', '막연한 마무리 CTA 배너', '漠然とした締めのCTAバナー'),
    description: t(
      'The page ends with a bare “Ready to get started?” banner instead of the product’s next step.',
      '페이지가 제품의 다음 단계 대신 “시작할 준비가 되셨나요?” 같은 빈 배너로 끝납니다.',
      'ページが製品の次の一歩ではなく、「始める準備はできましたか?」のような中身のないバナーで終わります。',
    ),
    replace: t(
      "End with the specific next action in the product's own terms (what happens after the click), placed in the page flow rather than a slogan banner.",
      '제품의 말로 구체적인 다음 동작(누르면 무슨 일이 일어나는지)을 쓰고, 구호 배너가 아니라 페이지 흐름 안에 두세요.',
      '製品自身の言葉で具体的な次の操作(押すと何が起きるか)を書き、スローガンのバナーではなくページの流れの中に置いてください。',
    ),
    antiPatternIds: ['generic-saas', 'abstract-consultancy-copy'],
    auditCheckIds: ['avoid-generic-saas', 'avoid-abstract-consultancy-copy'],
    criteria: [
      { id: 'last-section', text: 'It is the last content section before the footer.' },
      {
        id: 'bare-banner',
        text: `It holds only a heading of ≤ ${T.bannerHeadingMaxWords} words, at most one paragraph of ≤ ${T.bannerParagraphMaxWords} words, and 1–2 calls to action: no form fields, list, table, media, or code.`,
      },
      {
        id: 'stock-conversion-copy',
        text: 'Its heading or a call to action uses stock conversion copy (“Ready to get started?”, “Start your free trial”, “Join thousands of teams”, or the Korean and Japanese equivalents).',
      },
      { id: 'staged', text: 'It is staged as a banner: its heading is centered, or the section has its own background fill or image.' },
    ],
  },
  {
    id: 'generic-saas-skeleton',
    severity: 'major',
    scope: 'page',
    name: t('Generic SaaS page skeleton', '일반 SaaS 페이지 골격', '汎用SaaSページの骨格'),
    description: t(
      'The page follows the template order (generic opening, proof band, icon features, testimonials, closing banner), so the chosen style only recolors it.',
      '페이지가 템플릿 순서(일반 첫 화면 → 근거 띠 → 아이콘 기능 → 후기 → 마무리 배너)를 따릅니다. 고른 스타일은 색만 바꿉니다.',
      'ページがテンプレートの順序(汎用の冒頭→根拠の帯→アイコン機能→お客様の声→締めのバナー)に従っています。選んだスタイルは色を変えるだけです。',
    ),
    replace: t(
      "Order the page by what this product's visitor asks next, and drop template sections that have no product-specific content.",
      '이 제품을 보러 온 사람이 다음에 궁금해할 순서로 페이지를 다시 짜세요. 제품 고유의 내용이 없는 템플릿 섹션은 빼세요.',
      'この製品を見に来た人が次に知りたい順にページを組み直し、製品固有の内容がないテンプレートのセクションは外してください。',
    ),
    antiPatternIds: ['generic-saas'],
    auditCheckIds: ['avoid-generic-saas', 'style-direction-is-visible'],
    criteria: [
      {
        id: 'template-sections',
        text: `At least ${T.skeletonMinSections} template sections are present: a generic opening (gradient-blob-hero, centered-stack-hero, or stock-photo-hero), a proof band (logo-strip or trusted-by-band), icon feature cards, a testimonial block (a carousel or a static set of ≥ ${T.quotesMin} quotes), and a closing CTA banner.`,
      },
      { id: 'template-order', text: 'They appear in template order: the opening first, proof and features before testimonials, and the banner last.' },
    ],
  },
];

export function globalPattern(id: GlobalPatternId): GlobalPatternDef {
  const found = GLOBAL_PATTERNS.find((pattern) => pattern.id === id);
  if (!found) throw new Error(`unknown global structure pattern '${id}'`);
  return found;
}
