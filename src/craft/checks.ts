import { L } from '../foundations/types.js';
import { text } from '../localization.js';
import type { AuditApplicability, AuditAutomationLevel, AuditEvidenceType, AuditSeverity, Lang, LocalizedText } from '../types.js';

/**
 * The "craft" audit group: checks measured on the rendered page by the craft probe and judged by audit_rendered_craft.
 * Each check belongs to one craft foundation (src/foundations/craft.ts). A PASS means the measured values sit inside
 * the stated bands, not that the page is beautiful; the two manual checks (decoration, reference) need the host's
 * captures and judgement.
 */
export const CRAFT_CHECK_IDS = [
  'craft-type-faces', 'craft-type-synthesis', 'craft-type-script-match',
  'craft-tracking', 'craft-leading',
  'craft-size-scale',
  'craft-line-breaks', 'craft-heading-last-line',
  'craft-color-restraint', 'craft-spacing-scale',
  'craft-icon-consistency', 'craft-image-treatment', 'craft-figure-match', 'craft-decoration-purpose',
  'craft-reference-match',
] as const;
export type CraftCheckId = (typeof CRAFT_CHECK_IDS)[number];

export interface CraftCheckDef {
  id: CraftCheckId;
  foundationId: string;
  severity: AuditSeverity;
  applicability: AuditApplicability;
  evidenceTypes: AuditEvidenceType[];
  automation: AuditAutomationLevel;
  criterion: LocalizedText;
  why: LocalizedText;
  fix: LocalizedText;
}

const measured = { evidenceTypes: ['computed-style'] as AuditEvidenceType[], automation: 'assisted' as const };

export const CRAFT_CHECKS: readonly CraftCheckDef[] = [
  {
    id: 'craft-type-faces', foundationId: 'type-pairing', severity: 'minor', applicability: 'always', ...measured,
    criterion: L('Each text role renders in one face, at most three faces appear, a second face differs in kind from the first, and brand or editorial pages do not set headings and body in the default system face.', '역할마다 글꼴 하나로 그리고, 글꼴은 셋까지이며, 두 번째 글꼴은 첫 글꼴과 갈래가 다르고, 브랜드·편집 페이지는 제목과 본문을 기본 시스템 글꼴로 쓰지 않습니다.', '役割ごとに書体一つで描き、書体は三つまでで、二つ目の書体は一つ目と系統が違い、ブランドや編集ページは見出しと本文を既定のシステムフォントにしません。'),
    why: L('Faces that are almost alike or too many blur the hierarchy; a default system face gives a brand page no voice.', '거의 같거나 너무 많은 글꼴은 위계를 흐리고, 기본 시스템 글꼴은 브랜드 페이지에 목소리를 주지 못합니다.', 'ほぼ同じ書体や多すぎる書体は階層をぼかし、既定のシステムフォントはブランドページに声を与えません。'),
    fix: L('Keep one face per role and pair across kinds (serif with sans, a mono for data); pick a face from the style or webstylebook://typography/pairings/{id}.', '역할마다 글꼴 하나를 두고 갈래가 다른 글꼴끼리 짝지으세요(세리프와 산세리프, 데이터용 고정폭). 스타일이나 webstylebook://typography/pairings/{id}에서 고르세요.', '役割ごとに書体を一つにし、系統の違う書体で組みます(セリフとサンセリフ、データ用の等幅)。スタイルか webstylebook://typography/pairings/{id} から選びます。'),
  },
  {
    id: 'craft-type-synthesis', foundationId: 'type-pairing', severity: 'major', applicability: 'when-present', ...measured,
    criterion: L('Every bold or italic the page sets exists in the loaded web font; the browser synthesizes none.', '페이지가 지정한 굵은꼴과 기울임꼴이 모두 불러온 웹폰트에 있어서, 브라우저가 흉내 내어 만들지 않습니다.', 'ページが指定した太字と斜体はすべて読み込んだウェブフォントにあり、ブラウザは合成しません。'),
    why: L('Synthesized weights smear strokes; in Korean and Japanese they can hurt legibility.', '흉내 낸 굵기는 획을 뭉개고, 한국어·일본어에서는 읽기를 해칠 수 있습니다.', '合成された太さは画をつぶし、韓国語・日本語では読みやすさを損なうことがあります。'),
    fix: L('Load the weights you set (for example 700 in the Google Fonts URL), or set the weight the face has; add font-synthesis: none on CJK text.', '지정한 굵기를 불러오거나(예: Google Fonts URL에 700), 글꼴에 있는 굵기로 바꾸세요. 한중일 글에는 font-synthesis: none을 더하세요.', '指定した太さを読み込むか(例: Google Fonts の URL に 700)、書体にある太さに変えます。中日韓の文字には font-synthesis: none を加えます。'),
  },
  {
    id: 'craft-type-script-match', foundationId: 'type-pairing', severity: 'minor', applicability: 'when-present', ...measured,
    criterion: L('Where Latin and Korean or Japanese share a line, their faces match in apparent height and stem weight.', '라틴 글자와 한글·일본어가 한 줄에 섞이는 곳에서 두 글꼴의 보이는 높이와 획 굵기가 맞습니다.', '欧文と韓国語・日本語が同じ行に混じる場所で、二つの書体の見かけの高さと画の太さが合っています。'),
    why: L('A Latin word that looks smaller, lighter or heavier than the text around it reads as a mistake.', '주변 글보다 작거나 가볍거나 무거워 보이는 라틴 낱말은 실수처럼 읽힙니다.', '周りより小さく、軽く、または重く見える欧文の語は、誤りのように読めます。'),
    fix: L('Pair faces with matching proportions, or scale one with font-size-adjust or an @font-face size-adjust, and match weights.', '비례가 맞는 글꼴끼리 짝짓거나, font-size-adjust나 @font-face size-adjust로 한쪽 크기를 조정하고 굵기를 맞추세요.', '比率の合う書体で組むか、font-size-adjust や @font-face の size-adjust で一方の大きさを調整し、太さを合わせます。'),
  },
  {
    id: 'craft-tracking', foundationId: 'size-tracking-leading', severity: 'minor', applicability: 'always', ...measured,
    criterion: L('Tracking follows size: display type is no looser than body text or zero, body sits near zero, all caps below display size and small text are open, and Korean or Japanese display type is tightened less than a Latin heading of the same size.', '자간이 크기를 따릅니다. 큰 제목은 본문이나 0보다 넓지 않고, 본문은 0 가까이, 큰 제목이 아닌 대문자와 작은 글자는 넓게, 한글·일본어 큰 제목은 같은 크기의 라틴 제목보다 덜 좁힙니다.', '字間がサイズに従います。大見出しは本文や0より広くなく、本文はほぼ0、大見出しでない大文字と小さな文字は広く、韓国語・日本語の大見出しは同じサイズの欧文見出しより控えめに詰めます。'),
    why: L('Loose large type falls apart into letters; tight body text and tight caps are hard to read.', '자간이 넓은 큰 글자는 낱자로 흩어지고, 좁은 본문과 좁은 대문자는 읽기 어렵습니다.', '字間の広い大きな文字は一字ずつばらけ、詰まった本文と大文字は読みにくくなります。'),
    fix: L('Set tracking per size band: display about −0.01 to −0.05em (CJK about half), body near 0, all caps 0.05–0.12em.', '크기 구간마다 자간을 정하세요. 큰 제목은 약 −0.01~−0.05em(한중일은 그 절반 정도), 본문은 0 가까이, 대문자는 0.05~0.12em입니다.', 'サイズ帯ごとに字間を決めます。大見出しは約 −0.01〜−0.05em(中日韓はその半分ほど)、本文はほぼ0、大文字は0.05〜0.12emです。'),
  },
  {
    id: 'craft-leading', foundationId: 'size-tracking-leading', severity: 'major', applicability: 'always', ...measured,
    criterion: L('Line height falls as size grows: multi-line display type is tighter than body, body text has room (Latin about 1.2–2.0, CJK about 1.45–2.1), and no two lines of a heading touch.', '글자가 커질수록 행간이 줄어듭니다. 여러 줄 큰 제목은 본문보다 좁고, 본문은 여유가 있으며(라틴 약 1.2~2.0, 한중일 약 1.45~2.1), 제목의 두 줄이 서로 닿지 않습니다.', '文字が大きくなるほど行送りが詰まります。複数行の大見出しは本文より詰め、本文はゆとりがあり(欧文約1.2〜2.0、中日韓約1.45〜2.1)、見出しの二行が触れ合いません。'),
    why: L('Body-like leading on large type splits one statement into separate lines; touching lines are a rendering defect.', '큰 글자에 본문 같은 행간을 주면 한 문장이 여러 줄로 갈라져 보이고, 줄끼리 닿으면 렌더링 결함입니다.', '大きな文字に本文のような行送りを与えると一つの文が別々の行に見え、行同士が触れるのは描画の欠陥です。'),
    fix: L('Give display type a line height near 1.0–1.2 (CJK 1.15–1.35), body 1.4–1.7 (CJK 1.5–1.8), then re-check the listed headings for touching lines.', '큰 제목은 행간 1.0~1.2(한중일 1.15~1.35), 본문은 1.4~1.7(한중일 1.5~1.8)로 두고, 목록의 제목에서 줄이 닿지 않는지 다시 확인하세요.', '大見出しは行送り1.0〜1.2(中日韓1.15〜1.35)、本文は1.4〜1.7(中日韓1.5〜1.8)にし、一覧の見出しで行が触れないか再確認します。'),
  },
  {
    id: 'craft-size-scale', foundationId: 'size-contrast', severity: 'minor', applicability: 'always', ...measured,
    criterion: L('The page uses twelve or fewer text sizes in eight or fewer steps (sizes within 10% count as one step), no two heading sizes of 18px or more at the same weight are within 10% of each other, and on a wide brand or editorial page the main heading is at least twice the body size.', '글자 크기는 열두 가지 이하, 단계는 여덟 개 이하이고(10% 안쪽의 크기는 한 단계로 셉니다), 18px 이상의 같은 굵기 제목 크기 둘이 10% 안쪽으로 붙지 않으며, 넓은 화면의 브랜드·편집 페이지에서 주 제목이 본문의 두 배 이상입니다.', '文字サイズは十二種類以下、段階は八つ以下で(10%以内のサイズは一段階と数えます)、18px以上の同じ太さの見出しサイズ二つが10%以内に近づかず、広い画面のブランドや編集ページでは主見出しが本文の二倍以上です。'),
    why: L('Many close sizes look like mistakes and blur the reading order; a weak main heading gives the opening no first read.', '가까운 크기가 많으면 실수처럼 보이고 읽는 순서가 흐려지며, 약한 주 제목은 첫 화면에서 먼저 읽을 곳을 주지 못합니다.', '近いサイズが多いと誤りのように見えて読む順序がぼやけ、弱い主見出しは最初の画面に最初に読む場所を与えません。'),
    fix: L('Merge near-duplicate sizes into one step, separate the rest clearly, and enlarge the one heading that carries the page.', '거의 같은 크기를 한 단계로 합치고, 남은 단계를 뚜렷이 구별하고, 페이지를 이끄는 제목 하나를 키우세요.', 'ほぼ同じサイズを一段階にまとめ、残りをはっきり区別し、ページを導く見出し一つを大きくします。'),
  },
  {
    id: 'craft-line-breaks', foundationId: 'line-breaking', severity: 'major', applicability: 'always', evidenceTypes: ['computed-style'], automation: 'assisted',
    criterion: L('At this viewport no Korean word breaks mid-word, no short paragraph (three lines or fewer) ends with one word on a short last line, and the page does not scroll sideways.', '이 뷰포트에서 한국어 낱말이 중간에 끊기지 않고, 세 줄 이하의 짧은 문단이 짧은 마지막 줄에 낱말 하나로 끝나지 않으며, 페이지가 가로로 스크롤되지 않습니다.', 'このビューポートで韓国語の語が途中で切れず、三行以下の短い段落が短い最終行の語一つで終わらず、ページが横にスクロールしません。'),
    why: L('A broken Korean word reads as two wrong words at that width, and a sideways scroll hides part of every line.', '끊긴 한국어 낱말은 그 폭에서 엉뚱한 두 낱말로 읽히고, 가로 스크롤은 모든 줄의 일부를 가립니다.', '切れた韓国語の語はその幅で誤った二つの語に読め、横スクロールはすべての行の一部を隠します。'),
    fix: L('Add lang="ko" and word-break: keep-all on Korean text and text-wrap: pretty on short paragraphs; fix any overflow at its source.', '한국어 글에 lang="ko"와 word-break: keep-all을, 짧은 문단에 text-wrap: pretty를 더하세요. 가로 넘침은 원인 요소에서 고치세요.', '韓国語の文に lang="ko" と word-break: keep-all、短い段落に text-wrap: pretty を加えます。横のはみ出しは原因の要素で直します。'),
  },
  {
    id: 'craft-heading-last-line', foundationId: 'line-breaking', severity: 'major', applicability: 'always', ...measured,
    criterion: L('At this viewport no heading that wraps ends on a very short last line: under 30% of its longest line, or one word under half of it.', '이 뷰포트에서 여러 줄 제목의 마지막 줄이 아주 짧지 않습니다. 가장 긴 줄의 30% 미만이거나, 절반에 못 미치는 낱말 하나로 끝나는 제목이 없습니다.', 'このビューポートで複数行の見出しの最終行がとても短くなりません。最長行の30%未満か、半分に満たない語一つで終わる見出しがありません。'),
    why: L('A stub of a last line pulls the eye away from the heading\'s phrase and is the most visible break on the page.', '아주 짧은 마지막 줄은 제목의 구절에서 시선을 떼어 놓고, 페이지에서 가장 눈에 띄는 줄바꿈이 됩니다.', 'とても短い最終行は見出しの句から視線を引き離し、ページでいちばん目立つ改行になります。'),
    fix: L('Set text-wrap: balance on headings, with word-break: keep-all on Korean and <wbr> at phrase boundaries on Japanese and Chinese (Japanese can use word-break: auto-phrase with lang="ja" instead, in Chromium only); if the last line stays short, change the max-width or rewrite the heading, and check every width.', '제목에 text-wrap: balance를 지정하세요. 한국어 제목에는 word-break: keep-all을, 일본어·중국어 제목에는 구 경계에 <wbr>을 더하세요. 일본어는 lang="ja"와 함께 word-break: auto-phrase를 대신 쓸 수 있습니다(Chromium만 지원). 그래도 마지막 줄이 짧으면 max-width를 바꾸거나 제목을 고치고, 모든 폭에서 확인하세요.', '見出しに text-wrap: balance を指定し、韓国語の見出しには word-break: keep-all を、日本語・中国語の見出しには文節の境界に <wbr> を加えます。日本語は lang="ja" とともに word-break: auto-phrase を代わりに使えます(Chromium のみ)。それでも最終行が短いときは max-width を変えるか見出しを書き直し、すべての幅で確認します。'),
  },
  {
    id: 'craft-color-restraint', foundationId: 'color-spacing-restraint', severity: 'minor', applicability: 'always', ...measured,
    criterion: L('One accent hue appears beside neutrals and status colors, and chromatic fills cover no more than a quarter of the page.', '중립색과 상태 색 외에 강조 색상은 하나이고, 유채색 면은 페이지의 4분의 1을 넘지 않습니다.', '中立色と状態色のほかに強調色は一つで、有彩色の面はページの4分の1を超えません。'),
    why: L('Competing accents divide attention and weaken the action the accent should mark.', '서로 다투는 강조색은 시선을 나누고, 강조색이 표시해야 할 행동을 약하게 만듭니다.', '競い合う強調色は視線を分け、強調色が示すべき操作を弱めます。'),
    fix: L('Keep one accent for the primary action, selection and key marks; move other color to neutrals or status roles, or record why a second hue or large field is the identity.', '주요 행동·선택·핵심 표시에만 강조색 하나를 두고, 나머지는 중립색이나 상태 역할로 옮기세요. 둘째 색상이나 큰 색 면이 정체성이라면 그 이유를 기록하세요.', '主要な操作・選択・重要な印に強調色を一つだけ使い、ほかは中立色か状態の役割に移します。二つ目の色や大きな色面がアイデンティティなら理由を記録します。'),
  },
  {
    id: 'craft-spacing-scale', foundationId: 'color-spacing-restraint', severity: 'minor', applicability: 'always', ...measured,
    criterion: L('Sixteen or fewer spacing values cover 80% of the margins, paddings and gaps, and at least half of the uses are whole multiples of 2px.', '간격 값 열여섯 개 이하가 margin·padding·gap의 80%를 차지하고, 사용의 절반 이상이 2px의 배수입니다.', '十六個以下の余白の値が margin・padding・gap の80%を占め、使用の半分以上が 2px の倍数です。'),
    why: L('Many near-identical gaps hide which elements belong together and make the page look unsettled.', '거의 같은 간격이 많으면 무엇끼리 묶이는지 안 보이고 페이지가 어수선해 보입니다.', 'ほぼ同じ余白が多いと何がまとまりかが見えず、ページが落ち着かなく見えます。'),
    fix: L('Map spacing to a short scale on one base unit (4 or 8px) and use larger steps for larger separations.', '간격을 기본 단위(4px이나 8px) 하나의 짧은 척도에 맞추고, 큰 구분에는 큰 단계를 쓰세요.', '余白を一つの基本単位(4px か 8px)の短い尺度に合わせ、大きな区切りには大きな段階を使います。'),
  },
  {
    id: 'craft-icon-consistency', foundationId: 'asset-consistency', severity: 'minor', applicability: 'when-present', ...measured,
    criterion: L('Icons in links, buttons and navigation share one style (the other style stays under a fifth of them), stroke widths within a 1.5× range and at most six sizes.', '링크·버튼·내비게이션의 아이콘이 방식 하나를 쓰고(다른 방식은 5분의 1 미만), 선 굵기는 1.5배 범위 안, 크기는 여섯 가지 이하입니다.', 'リンク・ボタン・ナビゲーションのアイコンが一つの方式を使い(別の方式は5分の1未満)、線の太さは1.5倍の範囲内、大きさは六種類以下です。'),
    why: L('Icons from mixed sets look borrowed and pull attention unevenly.', '여러 세트에서 가져온 아이콘은 빌려 온 것처럼 보이고 시선을 고르지 않게 끕니다.', '複数のセットから集めたアイコンは借り物に見え、視線を不均等に引きます。'),
    fix: L('Use one icon set at one stroke weight matched to the adjacent text; keep filled icons for a selected state only.', '옆 글자 굵기에 맞춘 선 굵기 하나의 아이콘 세트를 쓰세요. 채움형은 선택 상태에만 쓰세요.', '隣の文字の太さに合わせた一つの線の太さのアイコンセットを使います。塗りは選択状態だけにします。'),
  },
  {
    id: 'craft-image-treatment', foundationId: 'asset-consistency', severity: 'minor', applicability: 'when-present', ...measured,
    criterion: L('Not counting avatars and logos, content images share at most two treatments (corner radius, filter, shadow, border), and one treatment covers at least half of them.', '프로필 사진과 로고를 빼고, 콘텐츠 이미지가 함께 쓰는 처리 방식(모서리·필터·그림자·테두리)은 두 가지 이하이고, 한 방식이 이미지의 절반 이상을 차지합니다.', 'アバターとロゴを除き、コンテンツ画像が共有する処理(角丸・フィルター・影・枠線)は二種類以下で、一つの処理が画像の半分以上を占めます。'),
    why: L('Photos treated each in its own way look collected rather than designed.', '사진마다 처리가 다르면 설계한 것이 아니라 모아 놓은 것처럼 보입니다.', '写真ごとに処理が違うと、設計したものではなく集めたもののように見えます。'),
    fix: L('Choose one treatment per image role and apply it to every image of that role.', '이미지 역할마다 처리 방식 하나를 정하고 그 역할의 모든 이미지에 적용하세요.', '画像の役割ごとに処理を一つ決め、その役割のすべての画像に適用します。'),
  },
  {
    id: 'craft-figure-match', foundationId: 'asset-consistency', severity: 'minor', applicability: 'when-present', ...measured,
    criterion: L('Text inside inline illustrations and diagrams uses the page’s faces, and no figure brings two or more hues the page does not use.', '인라인 도판과 도표 안의 글자는 페이지 글꼴을 쓰고, 페이지에 없는 색상을 둘 이상 들여오는 도판이 없습니다.', 'インラインの図版や図の中の文字はページの書体を使い、ページにない色相を二つ以上持ち込む図版がありません。'),
    why: L('A figure in another typeface or palette looks pasted in from elsewhere.', '다른 글꼴이나 팔레트의 도판은 다른 곳에서 붙여 넣은 것처럼 보입니다.', '別の書体やパレットの図版は、よそから貼り付けたように見えます。'),
    fix: L('Set figure labels in the page’s label face and redraw off-palette colors with the accent or neutrals.', '도판 라벨을 페이지 라벨 글꼴로 바꾸고, 팔레트 밖의 색은 강조색이나 중립색으로 다시 칠하세요.', '図版のラベルをページのラベル書体にし、パレット外の色は強調色か中立色で塗り直します。'),
  },
  {
    id: 'craft-decoration-purpose', foundationId: 'asset-consistency', severity: 'minor', applicability: 'when-present', evidenceTypes: ['screenshot', 'manual'], automation: 'manual',
    criterion: L('Every decoration adds information, an action cue or brand recognition that disappears when it is hidden; none needs a caption to explain why it is there.', '모든 장식은 숨기면 사라지는 정보·행동 단서·브랜드 인지를 더하고, 왜 있는지 캡션으로 설명할 필요가 없습니다.', 'すべての装飾は、隠すと消える情報・操作の手がかり・ブランドの認知を加えており、存在理由をキャプションで説明する必要がありません。'),
    why: L('Decoration that needs explaining makes viewers ask what it is and buries the content.', '설명이 필요한 장식은 보는 사람이 "이건 뭐지" 하고 묻게 만들고 내용을 묻어 버립니다.', '説明が必要な装飾は見る人に「これは何?」と思わせ、内容を埋もれさせます。'),
    fix: L('Capture the page with the listed decorations hidden and shown at the same viewport; remove each one whose absence loses nothing.', '같은 뷰포트에서 목록의 장식을 숨긴 화면과 보인 화면을 캡처하세요. 없어도 잃는 것이 없는 장식은 빼세요.', '同じビューポートで一覧の装飾を隠した画面と表示した画面を撮ります。なくても失うものがない装飾は外します。'),
  },
  {
    id: 'craft-reference-match', foundationId: 'reference-calibration', severity: 'minor', applicability: 'workflow-only', evidenceTypes: ['screenshot', 'manual'], automation: 'manual',
    criterion: L('The page was measured beside two or three references for the same page role at the same viewport, and each large difference was applied or kept with a recorded reason.', '같은 페이지 역할의 참고 사이트 두세 곳과 같은 뷰포트에서 나란히 쟀고, 큰 차이마다 반영했거나 이유를 기록하고 유지했습니다.', '同じページ役割の参考サイト二、三件と同じビューポートで並べて測り、大きな差ごとに反映したか、理由を記録して残しました。'),
    why: L('Passing checks does not show that a page can stand beside well-made pages; a side-by-side comparison does.', '검사를 통과했다고 잘 만든 페이지 옆에 설 수 있다는 뜻은 아닙니다. 나란히 놓은 비교가 그것을 보여 줍니다.', '検査を通っても、よくできたページの横に並べられるとは限りません。並べた比較がそれを示します。'),
    fix: L('Run the probe on the references, pass them as reference to audit_rendered_craft, and decide each listed difference on a side-by-side board.', '참고 사이트에서 probe를 실행해 audit_rendered_craft의 reference로 넘기고, 나란히 놓은 보드에서 목록의 차이마다 결정하세요.', '参考サイトで probe を実行して audit_rendered_craft の reference に渡し、並べたボードで一覧の差ごとに判断します。'),
  },
];

const BY_ID = new Map(CRAFT_CHECKS.map((check) => [check.id, check]));
export const craftCheck = (id: CraftCheckId): CraftCheckDef => BY_ID.get(id)!;

/** Audit-plan entries for the craft group. */
export function craftAuditChecks(locale: Lang) {
  return CRAFT_CHECKS.map((check) => ({
    id: check.id, severity: check.severity, applicability: check.applicability, evidenceTypes: [...check.evidenceTypes],
    automation: check.automation, criterion: text(check.criterion, locale), why: text(check.why, locale), remediation: text(check.fix, locale),
  }));
}
