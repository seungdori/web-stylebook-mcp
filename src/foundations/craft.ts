import { L, type DesignFoundation } from './types.js';

/**
 * Craft: the general techniques that make a page look finished and well matched, as opposed to usable. Each entry
 * names the audit_rendered_craft checks that measure it on the rendered page. The numbers in the decisions are
 * authored starting values, not laws; the sources support the direction (tighter tracking and leading at larger
 * sizes, few faces and sizes, keep-all for Korean, restrained color, consistent icons, comparison with other products).
 */
export const CRAFT_FOUNDATIONS: DesignFoundation[] = [
  {
    id: 'type-pairing', category: 'craft', name: L('Type pairing and script harmony', '글꼴 짝짓기와 문자 조화', '書体の組み合わせと文字の調和'),
    principle: L(
      'Give each text role one face; add a second face only when it does a different job and differs clearly in structure; make Latin and Korean or Japanese faces match in apparent size and weight.',
      '제목·본문·라벨 역할마다 글꼴 하나를 정합니다. 두 번째 글꼴은 다른 일을 맡고 구조가 뚜렷이 다를 때만 더합니다. 라틴 글꼴과 한글·일본어 글꼴은 보이는 크기와 굵기를 맞춥니다.',
      '見出し・本文・ラベルの役割ごとに書体を一つ決めます。二つ目の書体は別の役目があり、構造がはっきり違うときだけ加えます。欧文書体と韓国語・日本語の書体は、見かけの大きさと太さを合わせます。'),
    concerns: ['consistency', 'readability'], surfaces: ['global'], relatedPrincipleIds: ['deliberate-type-scale', 'align-for-reading'],
    sourceIds: ['pairing-typefaces', 'apple-typography', 'system-fonts', 'font-size-adjust', 'font-synthesis'],
    observe: [
      L('After fonts load, record the face each role actually renders for Latin and for Korean or Japanese text, the weights it uses, and whether the loaded face has those weights.',
        '글꼴을 불러온 뒤, 역할마다 라틴 글자와 한글·일본어 글자를 실제로 어떤 글꼴로 그리는지, 어떤 굵기를 쓰는지, 불러온 글꼴에 그 굵기가 있는지 기록하세요.',
        'フォント読込後、役割ごとに欧文と韓国語・日本語を実際にどの書体で描いているか、使う太さ、読み込んだ書体にその太さがあるかを記録します。'),
      L('Set a mixed line such as "Design 디자인 2026" in each role and compare the cap height with the Hangul or kana height, and the stem thickness, at the same size.',
        '"Design 디자인 2026" 같은 섞인 줄을 역할마다 놓고, 같은 크기에서 대문자 높이와 한글·가나 높이, 세로획 두께를 비교하세요.',
        '"Design デザイン 2026" のような混在行を役割ごとに置き、同じサイズでキャップハイトとハングル・仮名の高さ、縦画の太さを比べます。'),
    ],
    decisions: [
      {
        when: L('Headings and body use two faces of the same kind, such as two geometric sans, or more than three faces appear.', '제목과 본문이 같은 갈래의 글꼴 둘(예: 기하학적 산세리프 둘)을 쓰거나, 글꼴이 셋보다 많습니다.', '見出しと本文が同じ系統の書体二つ(例: 幾何学的サンセリフ二つ)を使うか、書体が三つより多くあります。'),
        change: L('Keep one face per role and pair across kinds: serif with sans, a mono for data, or a width or weight contrast within one family.', '역할마다 글꼴 하나를 두고, 갈래가 다른 글꼴끼리 짝지으세요. 세리프와 산세리프, 데이터용 고정폭, 또는 한 가족 안의 폭·굵기 대비입니다.', '役割ごとに書体を一つにし、系統の違う書体で組みます。セリフとサンセリフ、データ用の等幅、または一つのファミリー内の幅・太さの対比です。'),
        instead: L('One family with clear size, weight and case contrast is often enough; do not add a second face for variety.', '크기·굵기·대소문자 대비가 뚜렷하면 한 가족으로 충분한 경우가 많습니다. 변화를 주려고 두 번째 글꼴을 더하지 마세요.', 'サイズ・太さ・大文字小文字の対比がはっきりしていれば一つのファミリーで足りることが多く、変化のためだけに二つ目の書体を足しません。'),
      },
      {
        when: L('A brand or editorial page renders its headings and body in the default system face.', '브랜드·편집 페이지가 제목과 본문을 기본 시스템 글꼴로 그립니다.', 'ブランドや編集ページが見出しと本文を既定のシステムフォントで描いています。'),
        change: L('Choose a face with the voice the page needs from the style or its pairings, load it, and keep the system face as the fallback.', '스타일이나 그 글꼴 짝에서 페이지에 맞는 인상의 글꼴을 골라 불러오고, 시스템 글꼴은 대체 글꼴로 두세요.', 'スタイルやその組み合わせから必要な印象の書体を選んで読み込み、システムフォントは代替にします。'),
        instead: L('Dense apps, settings and tools may keep the platform face for familiarity and speed.', '밀도 높은 앱·설정·도구 화면은 익숙함과 속도를 위해 플랫폼 글꼴을 유지해도 됩니다.', '高密度のアプリ、設定、ツール画面は、慣れと速度のためにプラットフォームの書体を使い続けてかまいません。'),
      },
      {
        when: L('Latin looks smaller, thinner or heavier than the Korean or Japanese text beside it, or a CJK face is shown in a weight it does not have.', '라틴 글자가 옆의 한글·일본어보다 작거나 가늘거나 무거워 보이거나, 한중일 글꼴을 그 글꼴에 없는 굵기로 보여 줍니다.', '欧文が隣の韓国語・日本語より小さく、細く、または重く見えるか、中日韓の書体をその書体にない太さで表示しています。'),
        change: L('Pick faces whose heights and stems match, load every weight you set, or adjust the size with font-size-adjust or size-adjust; set font-synthesis: none on CJK text.', '높이와 획 두께가 맞는 글꼴을 고르고, 지정한 굵기를 모두 불러오거나 font-size-adjust·size-adjust로 크기를 맞추세요. 한중일 글에는 font-synthesis: none을 지정하세요.', '高さと画の太さが合う書体を選び、指定した太さをすべて読み込むか、font-size-adjust や size-adjust で大きさを合わせます。中日韓の文字には font-synthesis: none を指定します。'),
        instead: L('Do not shrink the CJK face to match a small Latin x-height; adjust the Latin face instead.', '라틴 글꼴의 작은 x-height에 맞추려고 한중일 글꼴을 줄이지 마세요. 라틴 글꼴 쪽을 조정하세요.', '欧文の小さな x-height に合わせて中日韓の書体を縮めないでください。欧文側を調整します。'),
      },
    ],
    preserve: L('Keep the brand face and the style’s authored fonts when they already fit the role; change a pairing only with a measured reason.', '브랜드 글꼴과 스타일의 저작 글꼴이 역할에 맞으면 유지하세요. 짝은 잰 근거가 있을 때만 바꾸세요.', 'ブランドの書体とスタイルの指定書体が役割に合うなら保ちます。組み合わせは測定した根拠があるときだけ変えます。'),
    compare: [{ evidence: 'computed-style', test: L(
      'Run audit_rendered_craft before and after at the same viewport with fonts loaded: faces per role, faces of the same kind, synthesized weights, and the Hangul or kana to Latin height and stem ratios.',
      '같은 뷰포트에서 글꼴을 불러온 뒤 audit_rendered_craft를 수정 전후에 실행하세요. 역할별 글꼴 수, 같은 갈래의 글꼴, 흉내 낸 굵기, 한글·가나 대 라틴의 높이와 획 두께 비율을 봅니다.',
      '同じビューポートでフォント読込後に audit_rendered_craft を変更前後で実行します。役割ごとの書体数、同じ系統の書体、合成された太さ、ハングル・仮名と欧文の高さと画の太さの比を見ます。') }],
    examples: [
      { surface: 'landing-page', before: L('Headline in Manrope, body in Inter: two near-identical sans.', '제목은 Manrope, 본문은 Inter입니다. 거의 같은 산세리프 둘입니다.', '見出しは Manrope、本文は Inter で、ほぼ同じサンセリフが二つです。'), after: L('Headline in a text serif, body in Inter: the change of voice is visible.', '제목은 본문용 세리프, 본문은 Inter입니다. 목소리의 차이가 보입니다.', '見出しは本文用セリフ、本文は Inter で、声の違いが見えます。') },
      { surface: 'content', before: L('Korean headings show synthesized bold from a web font loaded only at 400.', '400 굵기만 불러온 웹폰트로 한글 제목을 흉내 낸 굵은꼴로 보여 줍니다.', '400 だけ読み込んだウェブフォントで、韓国語の見出しが合成された太字になっています。'), after: L('The 700 weight is loaded and synthesis is off.', '700 굵기를 불러오고 흉내 내기를 껐습니다.', '700 を読み込み、合成をオフにしました。') },
    ],
    checks: ['craft-type-faces', 'craft-type-synthesis', 'craft-type-script-match'],
  },
  {
    id: 'size-tracking-leading', category: 'craft', name: L('Tracking and leading by size', '크기별 자간과 행간', 'サイズ別の字間と行送り'),
    principle: L(
      'As type gets larger, tighten tracking and relative line height; keep body text near zero tracking with generous leading; open up caps and small text; tighten Korean and Japanese less than Latin.',
      '글자가 클수록 자간과 상대 행간을 줄입니다. 본문은 자간을 0 가까이 두고 행간을 넉넉히 둡니다. 대문자와 작은 글자는 자간을 벌립니다. 한글·일본어는 라틴보다 덜 줄입니다.',
      '文字が大きいほど字間と相対的な行送りを詰めます。本文は字間をほぼ0にし、行送りをゆったり取ります。大文字と小さな文字は字間を広げます。韓国語・日本語は欧文より控えめに詰めます。'),
    concerns: ['readability', 'balance'], surfaces: ['global'], relatedPrincipleIds: ['measure-and-leading', 'deliberate-type-scale', 'align-for-reading'],
    sourceIds: ['type-scale-tokens', 'apple-typography', 'line-spacing', 'letterspacing', 'klreq'],
    observe: [L('Record letter-spacing in em and line height as a ratio of the font size for each size band (small, body, heading, display) and each script; check multi-line headings for lines that touch.',
      '크기 구간(작은 글자·본문·제목·큰 제목)과 문자 체계마다 자간(em)과 행간(글자 크기 대비 비율)을 기록하세요. 여러 줄 제목에서 줄끼리 닿는 곳이 있는지 보세요.',
      'サイズ帯(小・本文・見出し・大見出し)と文字体系ごとに、字間(em)と行送り(文字サイズに対する比)を記録します。複数行の見出しで行同士が触れていないか確認します。')],
    decisions: [
      {
        when: L('Display type uses the same or looser tracking and line height as body text, so large lines look loose and drift apart.', '큰 제목이 본문과 같거나 더 넓은 자간·행간을 써서, 큰 줄이 헐겁고 서로 떨어져 보입니다.', '大見出しが本文と同じか広い字間・行送りを使い、大きな行が緩く、離れて見えます。'),
        change: L('Tighten display tracking (often −0.01 to −0.05em for Latin text faces) and set line height near 1.0–1.2; then check that descenders and ascenders of adjacent lines do not touch.', '큰 제목의 자간을 줄이고(라틴 본문용 글꼴은 보통 −0.01~−0.05em) 행간을 1.0~1.2 가까이 두세요. 그 뒤 위아래 줄의 내림획과 올림획이 닿지 않는지 확인하세요.', '大見出しの字間を詰め(欧文の本文用書体ならおおむね −0.01〜−0.05em)、行送りを1.0〜1.2付近にします。その後、上下の行のディセンダーとアセンダーが触れないか確認します。'),
        instead: L('Faces drawn for display sizes, all-caps settings, and mono or pixel faces may need zero or positive tracking.', '큰 크기용으로 그린 글꼴, 대문자만 쓴 제목, 고정폭·픽셀 글꼴은 자간 0이나 양수가 맞을 수 있습니다.', '大サイズ用に描かれた書体、大文字だけの見出し、等幅・ピクセル書体は、字間0や正の値が合うことがあります。'),
      },
      {
        when: L('Body text has negative tracking or line height under about 1.3, or small labels and all caps are set tight.', '본문 자간이 음수이거나 행간이 약 1.3보다 작고, 작은 라벨이나 대문자가 좁게 붙어 있습니다.', '本文の字間が負か行送りが約1.3未満で、小さなラベルや大文字が詰まっています。'),
        change: L('Keep body tracking near zero with line height around 1.4–1.7 (about 1.5–1.8 for Korean and Japanese); give all caps 0.05–0.12em and small text slightly positive tracking.', '본문 자간은 0 가까이, 행간은 약 1.4~1.7(한글·일본어는 약 1.5~1.8)로 두세요. 대문자는 0.05~0.12em, 작은 글자는 약간의 양의 자간을 주세요.', '本文の字間はほぼ0、行送りは約1.4〜1.7(韓国語・日本語は約1.5〜1.8)にします。大文字には0.05〜0.12em、小さな文字にはわずかに正の字間を与えます。'),
        instead: L('Very long lines need more leading and very short ones less; WCAG spacing overrides are a resilience test, not the default.', '아주 긴 줄은 행간을 더, 아주 짧은 줄은 덜 주세요. WCAG 간격 재정의 값은 견딤 검사이지 기본값이 아닙니다.', 'とても長い行は行送りを多く、短い行は少なくします。WCAG の間隔変更値は耐性の検査であり既定値ではありません。'),
      },
      {
        when: L('Korean or Japanese headings copy the Latin tracking, or are set tighter than the Latin headings.', '한글·일본어 제목이 라틴 자간을 그대로 쓰거나 라틴 제목보다 더 좁습니다.', '韓国語・日本語の見出しが欧文の字間をそのまま使うか、欧文の見出しより詰まっています。'),
        change: L('Tighten CJK display text about half as much as Latin (for example −0.02em where Latin uses −0.04em) and give it more line height than Latin.', '한중일 큰 제목은 라틴의 절반 정도만 줄이고(라틴이 −0.04em이면 −0.02em 정도), 행간은 라틴보다 넉넉히 주세요.', '中日韓の大見出しは欧文の半分ほど詰め(欧文が −0.04em なら −0.02em 程度)、行送りは欧文より広めにします。'),
        instead: L('CJK body text stays at zero tracking; do not apply Latin optical tightening to every size.', '한중일 본문은 자간 0을 유지하세요. 라틴 글꼴의 시각 보정을 모든 크기에 적용하지 마세요.', '中日韓の本文は字間0のままにし、欧文の視覚的な詰めをすべてのサイズに当てはめません。'),
      },
    ],
    preserve: L('Keep authored type tokens unless a measurement shows the problem; adjust by size band, not element by element.', '잰 값으로 문제가 드러나지 않으면 저작된 글자 토큰을 유지하세요. 요소마다가 아니라 크기 구간 단위로 조정하세요.', '測定で問題が示されない限り、指定された文字トークンを保ちます。要素ごとではなくサイズ帯ごとに調整します。'),
    compare: [
      { evidence: 'computed-style', test: L('Run audit_rendered_craft at the same viewports before and after: tracking and leading per size band and script, and line collisions in multi-line headings.', '같은 뷰포트에서 audit_rendered_craft를 수정 전후에 실행하세요. 크기 구간·문자 체계별 자간과 행간, 여러 줄 제목의 줄 겹침을 봅니다.', '同じビューポートで audit_rendered_craft を変更前後に実行します。サイズ帯・文字体系ごとの字間と行送り、複数行見出しの行の重なりを見ます。') },
      { evidence: 'rendered', test: L('Look at the largest heading at narrow and wide viewports in each script; descenders, accents and Hangul final consonants must not touch the next line.', '좁은 뷰포트와 넓은 뷰포트에서 가장 큰 제목을 문자 체계마다 보세요. 내림획, 악센트, 한글 받침이 다음 줄에 닿으면 안 됩니다.', '狭いビューポートと広いビューポートで最大の見出しを文字体系ごとに見ます。ディセンダー、アクセント、ハングルの終声が次の行に触れてはいけません。') },
    ],
    examples: [
      { surface: 'landing-page', before: L('A 72px headline at line height 1.5 and 0 tracking reads as three separate lines.', '72px 제목이 행간 1.5, 자간 0이라 세 줄이 따로 읽힙니다.', '72px の見出しが行送り1.5、字間0で、三行が別々に読めます。'), after: L('Line height 1.05 and −0.03em hold it together as one statement.', '행간 1.05와 −0.03em으로 한 문장으로 묶여 보입니다.', '行送り1.05と −0.03em で一つの文としてまとまります。') },
      { surface: 'content', before: L('Korean article titles inherit −0.05em from the English design and the syllables crowd.', '한글 기사 제목이 영어 디자인의 −0.05em을 물려받아 글자가 붙습니다.', '韓国語の記事見出しが英語デザインの −0.05em を受け継ぎ、字が詰まっています。'), after: L('Korean titles use −0.02em and line height 1.3.', '한글 제목은 −0.02em, 행간 1.3을 씁니다.', '韓国語の見出しは −0.02em、行送り1.3にしました。') },
    ],
    checks: ['craft-tracking', 'craft-leading'],
  },
  {
    id: 'size-contrast', category: 'craft', name: L('Few sizes, clear steps', '적은 크기 단계, 뚜렷한 차이', '少ないサイズ段階、はっきりした差'),
    principle: L(
      'Use as few type sizes as the reading order needs and make adjacent steps clearly different, so the hierarchy reads at a glance.',
      '읽는 순서에 필요한 만큼만 글자 크기 단계를 두고, 이웃한 단계는 뚜렷이 다르게 해서 위계가 한눈에 읽히게 합니다.',
      '読む順序に必要なだけのサイズ段階にし、隣り合う段階ははっきり変えて、階層が一目で読めるようにします。'),
    concerns: ['scanability', 'restraint'], surfaces: ['global'], relatedPrincipleIds: ['deliberate-type-scale', 'contrast-before-scale', 'attention-budget'],
    sourceIds: ['headings', 'apple-typography', 'type-scale-tokens', 'visual-hierarchy'],
    observe: [L('At each viewport, list the distinct rendered font sizes with their roles and counts; note sizes within about 10% of each other at the same weight, and the ratio of the largest heading to body text.',
      '뷰포트마다 실제로 그려진 글자 크기를 역할과 개수와 함께 나열하세요. 같은 굵기에서 약 10% 안쪽으로 붙은 크기와, 가장 큰 제목과 본문의 비율을 적으세요.',
      'ビューポートごとに実際に描かれた文字サイズを役割と数とともに並べます。同じ太さで約10%以内に近いサイズと、最大の見出しと本文の比を記録します。')],
    decisions: [
      {
        when: L('Eight or more sizes appear, or two steps at the same weight differ by less than about 10% (15 and 16px).', '크기가 여덟 가지 이상이거나, 같은 굵기의 두 단계가 약 10%보다 적게 다릅니다(15px과 16px).', 'サイズが八種類以上あるか、同じ太さの二つの段階の差が約10%未満です(15pxと16px)。'),
        change: L('Merge near-duplicate sizes into one step and separate the remaining steps by size, or by weight and space where sizes must stay close.', '거의 같은 크기는 한 단계로 합치고, 남은 단계는 크기로, 크기를 가깝게 둬야 하면 굵기와 여백으로 구별하세요.', 'ほぼ同じサイズは一つの段階にまとめ、残りの段階はサイズで、サイズを近く保つ必要があれば太さと余白で区別します。'),
        instead: L('Long documents and dense tools can separate levels by weight, color and space; do not inflate sizes to force contrast.', '긴 문서와 밀도 높은 도구는 굵기·색·여백으로 단계를 구별할 수 있습니다. 대비를 만들려고 크기를 부풀리지 마세요.', '長い文書や高密度のツールは、太さ・色・余白で段階を区別できます。対比のためにサイズを膨らませません。'),
      },
      {
        when: L('A brand or editorial page sets its main heading at less than about twice the body size, so the opening has no clear first read.', '브랜드·편집 페이지의 주 제목이 본문의 약 두 배보다 작아서 첫 화면에서 먼저 읽을 곳이 없습니다.', 'ブランドや編集ページの主見出しが本文の約二倍より小さく、最初の画面で最初に読む場所がありません。'),
        change: L('Enlarge the one heading that carries the page and keep the steps below it small and few.', '페이지를 이끄는 제목 하나를 키우고, 그 아래 단계는 작고 적게 두세요.', 'ページを導く見出し一つを大きくし、その下の段階は小さく少なくします。'),
        instead: L('Dashboards, settings and forms need compact headings; a giant display size is not a goal there.', '대시보드·설정·폼에는 작은 제목이 맞습니다. 거기서 아주 큰 제목은 목표가 아닙니다.', 'ダッシュボード、設定、フォームには小さな見出しが合います。そこで巨大な見出しは目標ではありません。'),
      },
    ],
    preserve: L('Keep semantic heading levels and readable small text; a step can disappear visually without losing its markup.', '의미상 제목 단계와 읽을 수 있는 작은 글자를 유지하세요. 눈에 보이는 단계를 줄여도 마크업의 단계는 남겨 둘 수 있습니다.', '意味上の見出し階層と読める小さな文字を保ちます。見た目の段階を減らしても、マークアップの階層は残せます。'),
    compare: [{ evidence: 'computed-style', test: L('Run audit_rendered_craft per viewport before and after: the number of distinct sizes, near-duplicate pairs and the largest-to-body ratio.', '뷰포트마다 audit_rendered_craft를 수정 전후에 실행하세요. 서로 다른 크기 수, 거의 같은 크기 쌍, 가장 큰 제목과 본문의 비율을 봅니다.', 'ビューポートごとに audit_rendered_craft を変更前後に実行します。異なるサイズの数、ほぼ同じサイズの組、最大の見出しと本文の比を見ます。') }],
    examples: [
      { surface: 'landing-page', before: L('Sizes of 13, 14, 15, 16, 18, 20, 24, 28 and 40px compete.', '13, 14, 15, 16, 18, 20, 24, 28, 40px이 서로 다툽니다.', '13、14、15、16、18、20、24、28、40px が競い合っています。'), after: L('Five steps: 13, 16, 20, 32 and 64px.', '13, 16, 20, 32, 64px의 다섯 단계입니다.', '13、16、20、32、64px の五段階です。') },
      { surface: 'settings', before: L('Section titles are 17px beside 16px labels.', '섹션 제목 17px이 16px 라벨 옆에 있습니다.', 'セクション見出し17pxが16pxのラベルの横にあります。'), after: L('Titles stay at 16px but use semibold weight and more space above.', '제목은 16px 그대로 두고 semibold 굵기와 위쪽 여백으로 구별합니다.', '見出しは16pxのまま、semibold と上の余白で区別します。') },
    ],
    checks: ['craft-size-scale'],
  },
  {
    id: 'line-breaking', category: 'craft', name: L('Line breaks that read well', '읽기 좋은 줄바꿈', '読みやすい改行'),
    principle: L(
      'At every viewport the page supports, Korean breaks between words. Headings carry text-wrap: balance, with word-break: keep-all in Korean and phrase-boundary breaks in Japanese and Chinese, so they break between words or phrases and end on lines of similar length. No heading or short paragraph ends on a stranded word.',
      '페이지가 지원하는 모든 화면 폭에서 한국어는 어절 경계에서 줄을 바꿉니다. 제목에는 text-wrap: balance를 지정하고, 한국어 제목에는 word-break: keep-all을, 일본어·중국어 제목에는 구 경계 줄바꿈을 더해 낱말이나 구 사이에서 줄을 바꾸고 줄 길이를 고르게 합니다. 제목과 짧은 문단의 마지막 줄에 낱말 하나만 남기지 않습니다.',
      'ページが対応するすべての画面幅で、韓国語は語の境界で改行します。見出しには text-wrap: balance を指定し、韓国語の見出しには word-break: keep-all を、日本語・中国語の見出しには文節の境界での改行を加え、語や文節の間で改行して行の長さをそろえます。見出しと短い段落の最終行に語を一つだけ残しません。'),
    concerns: ['readability', 'responsiveness'], surfaces: ['global'], relatedPrincipleIds: ['align-for-reading', 'measure-and-leading', 'task-sized-composition'],
    sourceIds: ['word-break', 'klreq', 'text-wrap', 'reflow'],
    observe: [L('Render at the supported widths and just either side of the widths where a heading changes its line count; read each heading and lead paragraph line by line, including long names and mixed Korean and English.',
      '지원하는 화면 폭과, 제목의 줄 수가 바뀌는 폭의 바로 양옆에서 렌더하세요. 긴 이름과 한영 혼합 문장을 포함해 제목과 도입 문단을 한 줄씩 읽으세요.',
      '対応する画面幅と、見出しの行数が変わる幅のすぐ両側で描画します。長い名前や日英混在の文を含め、見出しと導入段落を一行ずつ読みます。')],
    decisions: [
      {
        when: L('Korean words split across lines in the middle of an eojeol.', '한국어 낱말이 어절 가운데에서 끊겨 다음 줄로 넘어갑니다.', '韓国語の語が語節の途中で切れて次の行に送られます。'),
        change: L('Declare lang="ko" and set word-break: keep-all on Korean text, with overflow-wrap: anywhere as a fallback for long unbroken strings.', 'lang="ko"를 선언하고 한국어 글에 word-break: keep-all을 지정하세요. 띄어쓰기 없는 긴 문자열에는 overflow-wrap: anywhere를 대비책으로 두세요.', 'lang="ko" を宣言し、韓国語の文に word-break: keep-all を指定します。空白のない長い文字列には overflow-wrap: anywhere を予備として置きます。'),
        instead: L('Very narrow cells with long compounds may need a manual break or a shorter label rather than overflow.', '긴 합성어가 들어가는 아주 좁은 칸은 넘치게 두기보다 직접 줄을 나누거나 라벨을 줄여야 할 수 있습니다.', '長い複合語が入るとても狭い欄は、はみ出させるより手動で改行するかラベルを短くする必要があります。'),
      },
      {
        when: L('A heading wraps onto two or more lines, in any language.', '제목이 두 줄 이상으로 넘어갑니다. 언어는 상관없습니다.', '見出しが二行以上に折り返します。言語は問いません。'),
        change: L('Set word-break: keep-all and text-wrap: balance on the heading, and keep overflow-wrap: anywhere as the fallback. keep-all changes nothing in Latin text, so the same rule serves Latin and Korean headings.', '제목에 word-break: keep-all과 text-wrap: balance를 지정하고, overflow-wrap: anywhere를 대비책으로 두세요. keep-all은 라틴 글자에는 영향이 없어서 라틴 글자와 한국어 제목에 같은 규칙을 쓸 수 있습니다.', '見出しに word-break: keep-all と text-wrap: balance を指定し、overflow-wrap: anywhere を予備として置きます。keep-all は欧文には影響しないので、欧文と韓国語の見出しに同じ規則を使えます。'),
        instead: L('Japanese and Chinese headings have no spaces, so keep-all leaves them almost no place to break: put <wbr> at phrase boundaries, or set word-break: auto-phrase with lang="ja" (Chromium only); otherwise the fallback breaks the heading wherever it overflows.', '일본어와 중국어 제목에는 띄어쓰기가 없어서 keep-all을 쓰면 줄을 바꿀 곳이 거의 없습니다. 구 경계에 <wbr>을 넣거나, lang="ja"와 함께 word-break: auto-phrase를 지정하세요(Chromium만 지원). 둘 다 없으면 대비책이 넘치는 자리에서 아무 데나 줄을 바꿉니다.', '日本語と中国語の見出しには空白がないため、keep-all では改行できる位置がほとんどありません。文節の境界に <wbr> を入れるか、lang="ja" とともに word-break: auto-phrase を指定します(Chromium のみ)。どちらもないと、予備の指定がはみ出した位置で任意に改行します。'),
      },
      {
        when: L('A heading\'s last line is under about 30% of its longest line or one short word, or a lead paragraph ends with one word alone.', '제목의 마지막 줄이 가장 긴 줄의 약 30% 미만이거나 짧은 낱말 하나입니다. 또는 도입 문단이 낱말 하나로 끝납니다.', '見出しの最終行が最長行の約30%未満か短い語一つです。または導入段落が語一つで終わります。'),
        change: L('With the line-break rules and balance in place, change the heading\'s max-width or rewrite the line, and set text-wrap: pretty on lead paragraphs; check again at every viewport.', '줄바꿈 규칙과 balance를 지정한 뒤에도 짧으면 제목의 max-width를 바꾸거나 문장을 고치세요. 도입 문단에는 text-wrap: pretty를 지정하세요. 모든 화면 폭에서 다시 확인하세요.', '改行の規則と balance を指定しても短いときは、見出しの max-width を変えるか文を書き直します。導入段落には text-wrap: pretty を指定します。すべての画面幅で再確認します。'),
        instead: L('Do not insert fixed <br> or non-breaking spaces that fit only one width; long running text can keep a short last line.', '한 폭에서만 맞는 고정 <br>이나 줄바꿈 없는 공백을 넣지 마세요. 긴 본문은 마지막 줄이 짧아도 됩니다.', '一つの幅でしか合わない固定の <br> やノーブレークスペースを入れません。長い本文は最終行が短くてもかまいません。'),
      },
    ],
    preserve: L('Keep the wording and order; fix breaks with wrapping rules first and copy edits second.', '문장과 순서를 유지하세요. 줄바꿈은 먼저 줄바꿈 규칙으로, 그다음에 문장 수정으로 고치세요.', '文言と順序を保ちます。改行はまず折り返しの規則で、次に文の修正で直します。'),
    compare: [{ evidence: 'rendered', test: L('Run audit_rendered_craft before and after at a phone width and a wide one, and call it again for the widths where a heading changes its line count: Korean mid-word breaks, headings whose last line is under 30% of the longest or one short word, short paragraphs ending on one word, and horizontal overflow.', '휴대폰 폭과 넓은 폭에서 audit_rendered_craft를 수정 전후에 실행하고, 제목의 줄 수가 바뀌는 폭에서 한 번 더 호출하세요. 한국어 어절 중간 끊김, 마지막 줄이 가장 긴 줄의 30% 미만이거나 짧은 낱말 하나인 제목, 낱말 하나로 끝나는 짧은 문단, 가로 넘침을 봅니다.', 'スマートフォン幅と広い幅で audit_rendered_craft を変更前後に実行し、見出しの行数が変わる幅でもう一度呼び出します。韓国語の語節途中の改行、最終行が最長行の30%未満か短い語一つの見出し、語一つで終わる短い段落、横方向のはみ出しを見ます。') }],
    examples: [
      { surface: 'landing-page', before: L('At 390px a Korean heading breaks as "지금 바로 시작하세" / "요."', '390px에서 한국어 제목이 "지금 바로 시작하세" / "요."로 끊깁니다.', '390px で韓国語の見出しが「지금 바로 시작하세」/「요.」と切れます。'), after: L('keep-all and balance give "지금 바로" / "시작하세요."', 'keep-all과 balance로 "지금 바로" / "시작하세요."가 됩니다.', 'keep-all と balance で「지금 바로」/「시작하세요.」になります。') },
      { surface: 'onboarding', before: L('An English step title leaves "it." alone on its second line.', '영어 단계 제목의 둘째 줄에 "it."만 남습니다.', '英語のステップ見出しの二行目に「it.」だけが残ります。'), after: L('Two balanced lines of similar length.', '길이가 비슷한 두 줄로 고르게 나뉩니다.', '長さの近い二行にそろいます。') },
    ],
    checks: ['craft-line-breaks', 'craft-heading-last-line'],
  },
  {
    id: 'color-spacing-restraint', category: 'craft', name: L('Color restraint and spacing rhythm', '색 절제와 간격 리듬', '色の節制と余白のリズム'),
    principle: L(
      'Build on neutrals with one accent hue on small areas, keep status colors separate, and space everything from a few values on one base unit.',
      '중립색 위에 강조 색상 하나를 작은 면에 씁니다. 상태 색은 따로 둡니다. 간격은 기본 단위 하나에서 나온 몇 개의 값만 씁니다.',
      '中立色の上に強調色を一つ、小さな面に使います。状態色は分けておきます。余白は一つの基本単位から作った少数の値だけを使います。'),
    concerns: ['restraint', 'consistency'], surfaces: ['global'], relatedPrincipleIds: ['role-based-color', 'bounded-choice-system', 'relational-spacing', 'attention-budget'],
    sourceIds: ['apple-color', 'color-roles', 'spacing', 'proximity'],
    observe: [L('Measure the share of the page painted in chromatic color, the hue groups in use and where each appears; list the distinct margin, padding and gap values and how often each is used.',
      '페이지에서 유채색으로 칠한 면적의 비율, 쓰인 색상 묶음과 각각이 나오는 곳을 재세요. 서로 다른 margin·padding·gap 값과 각 값의 사용 횟수를 나열하세요.',
      'ページで有彩色に塗られた面積の割合、使われている色相のまとまりとその場所を測ります。異なる margin・padding・gap の値とそれぞれの使用回数を並べます。')],
    decisions: [
      {
        when: L('Two or more accent hues compete, or chromatic fills cover a large share of the page without a reason.', '강조 색상 둘 이상이 다투거나, 이유 없이 유채색 면이 페이지의 큰 부분을 덮습니다.', '二つ以上の強調色が競い合うか、理由なく有彩色の面がページの大部分を覆っています。'),
        change: L('Keep one accent hue for the primary action, selection and key marks; move other color to neutrals or to status roles.', '주요 행동·선택·핵심 표시에만 강조 색상 하나를 두고, 나머지 색은 중립색이나 상태 역할로 옮기세요.', '主要な操作・選択・重要な印には強調色を一つだけ使い、ほかの色は中立色か状態の役割に移します。'),
        instead: L('A brand whose identity is one bold color field, data visualization and status colors are exceptions; measure them separately.', '정체성이 강한 색 면 하나인 브랜드, 데이터 시각화, 상태 색은 예외입니다. 따로 재세요.', '一つの強い色面がアイデンティティのブランド、データ可視化、状態色は例外です。別に測ります。'),
      },
      {
        when: L('Spacing uses many near-identical values (14, 15, 17, 18px) without a pattern.', '간격에 거의 같은 값(14, 15, 17, 18px)이 규칙 없이 여러 개 쓰입니다.', '余白にほぼ同じ値(14、15、17、18px)が規則なく多く使われています。'),
        change: L('Map spacing to a short scale on one base unit (4 or 8px) and give larger gaps to larger separations.', '간격을 기본 단위(4px이나 8px) 하나의 짧은 척도에 맞추고, 큰 구분에는 큰 간격을 주세요.', '余白を一つの基本単位(4px か 8px)の短い尺度に合わせ、大きな区切りには大きな余白を与えます。'),
        instead: L('Optical adjustments inside components are fine, and fluid values from clamp() count as one step per viewport.', '컴포넌트 안의 시각 보정은 괜찮고, clamp()로 만든 유동 값은 뷰포트마다 한 단계로 셉니다.', 'コンポーネント内の視覚的な調整は問題なく、clamp() による可変値はビューポートごとに一段階と数えます。'),
      },
    ],
    preserve: L('Keep brand and status meanings, contrast and established groupings.', '브랜드와 상태의 의미, 대비, 이미 자리 잡은 묶음을 유지하세요.', 'ブランドと状態の意味、対比、定着したまとまりを保ちます。'),
    compare: [{ evidence: 'computed-style', test: L('Run audit_rendered_craft before and after: accent hue groups, chromatic area share, the spacing values that cover most uses and the share on a 2px grid.', 'audit_rendered_craft를 수정 전후에 실행하세요. 강조 색상 묶음, 유채색 면적 비율, 대부분의 사용을 차지하는 간격 값의 수, 2px 격자에 맞는 비율을 봅니다.', 'audit_rendered_craft を変更前後に実行します。強調色のまとまり、有彩色の面積比、使用の大半を占める余白の値の数、2px グリッドに合う割合を見ます。') }],
    examples: [
      { surface: 'landing-page', before: L('Blue buttons, purple badges, a teal hero and orange links.', '파란 버튼, 보라 배지, 청록 히어로, 주황 링크가 섞여 있습니다.', '青いボタン、紫のバッジ、青緑のヒーロー、オレンジのリンクが混在しています。'), after: L('A neutral page with one blue for actions and highlights.', '중립색 페이지에 행동과 강조에만 파란색 하나를 씁니다.', '中立色のページで、操作と強調にだけ青を一つ使います。') },
      { surface: 'form', before: L('Gaps of 10, 12, 14, 18 and 22px between fields.', '필드 사이 간격이 10, 12, 14, 18, 22px입니다.', '項目間の余白が10、12、14、18、22pxです。'), after: L('Fields 16px apart and groups 32px apart.', '필드는 16px, 묶음은 32px 간격입니다.', '項目は16px、グループは32px 離します。') },
    ],
    checks: ['craft-color-restraint', 'craft-spacing-scale'],
  },
  {
    id: 'asset-consistency', category: 'craft', name: L('Consistent assets', '에셋 일관성', 'アセットの一貫性'),
    principle: L(
      'Photos, illustrations and icons follow one page rule for stroke weight, treatment, label type and color; decoration that needs an explanation is removed.',
      '사진·도판·아이콘은 선 굵기, 처리 방식, 라벨 글꼴, 색에서 페이지 규칙 하나를 따릅니다. 설명이 필요한 장식은 뺍니다.',
      '写真・図版・アイコンは、線の太さ、処理、ラベルの書体、色についてページの規則一つに従います。説明が必要な装飾は外します。'),
    concerns: ['consistency', 'restraint'], surfaces: ['global'], relatedPrincipleIds: ['iconography-has-a-job', 'resilient-imagery', 'bounded-choice-system'],
    sourceIds: ['interface-icons', 'image-purpose', 'visual-hierarchy'],
    observe: [L('List icons with their rendered size, stroke width and filled or outlined style; images with corner radius, filter and shadow; figure labels with their font and colors; and each decoration with what it adds.',
      '아이콘은 렌더 크기·선 굵기·채움/선 방식을, 이미지는 모서리·필터·그림자를, 도판 라벨은 글꼴과 색을, 장식은 무엇을 더하는지를 나열하세요.',
      'アイコンは描画サイズ・線の太さ・塗り/線の方式、画像は角丸・フィルター・影、図版のラベルは書体と色、装飾は何を加えているかを並べます。')],
    decisions: [
      {
        when: L('Icons mix filled and outlined styles or stroke widths, or figures use fonts and colors found nowhere else on the page.', '아이콘이 채움형과 선형, 여러 선 굵기를 섞거나, 도판이 페이지 어디에도 없는 글꼴과 색을 씁니다.', 'アイコンが塗りと線、複数の線の太さを混ぜているか、図版がページのどこにもない書体や色を使っています。'),
        change: L('Use one icon set at one stroke weight matched to the adjacent text; set figure labels in the page’s label face and draw them from the page palette.', '옆 글자 굵기에 맞춘 선 굵기 하나의 아이콘 세트를 쓰세요. 도판 라벨은 페이지 라벨 글꼴로, 색은 페이지 팔레트에서 가져오세요.', '隣の文字の太さに合わせた一つの線の太さのアイコンセットを使います。図版のラベルはページのラベル書体で、色はページのパレットから取ります。'),
        instead: L('A filled icon may mark the selected state of an outlined set, and product screenshots keep their own interface.', '선형 세트에서 선택 상태만 채움형으로 표시할 수 있고, 제품 스크린샷은 그 제품의 화면을 그대로 둡니다.', '線のセットで選択状態だけ塗りにしてもよく、製品のスクリーンショットはその製品の画面のままにします。'),
      },
      {
        when: L('Photos use different corner radii, filters or shadows without a rule.', '사진의 모서리·필터·그림자가 규칙 없이 제각각입니다.', '写真の角丸・フィルター・影が規則なくばらばらです。'),
        change: L('Choose one treatment per image role (for example square photos without shadow, round avatars) and apply it everywhere.', '이미지 역할마다 처리 방식 하나(예: 사진은 각진 모서리에 그림자 없음, 프로필은 원형)를 정하고 모든 곳에 적용하세요.', '画像の役割ごとに処理を一つ決め(例: 写真は角を立て影なし、アバターは円形)、すべての場所に適用します。'),
        instead: L('A deliberate contrast between two roles is a rule too; write it down.', '두 역할 사이의 의도한 대비도 규칙입니다. 적어 두세요.', '二つの役割の間の意図した対比も規則です。書き留めます。'),
      },
      {
        when: L('A decorative element needs a caption or an explanation for a first-time viewer to know why it is there.', '처음 보는 사람이 장식이 왜 있는지 알려면 캡션이나 설명이 필요합니다.', '初めて見る人が装飾の理由を知るのに、キャプションや説明が必要です。'),
        change: L('Compare the screen with and without it; remove it if no information or action cue disappears.', '장식이 있는 화면과 없는 화면을 비교하세요. 사라지는 정보나 행동 단서가 없으면 빼세요.', '装飾がある画面とない画面を比べます。消える情報や操作の手がかりがなければ外します。'),
        instead: L('Keep decoration that carries brand recognition or structure the page relies on.', '브랜드 인지나 페이지가 기대는 구조를 맡은 장식은 유지하세요.', 'ブランドの認知やページが頼る構造を担う装飾は残します。'),
      },
    ],
    preserve: L('Keep product imagery, required credits and alt text.', '제품 이미지, 필요한 출처 표기, 대체 텍스트를 유지하세요.', '製品画像、必要なクレジット、代替テキストを保ちます。'),
    compare: [
      { evidence: 'computed-style', test: L('Run audit_rendered_craft before and after: icon stroke widths and styles, image treatments, and figure fonts and colors.', 'audit_rendered_craft를 수정 전후에 실행하세요. 아이콘 선 굵기와 방식, 이미지 처리, 도판의 글꼴과 색을 봅니다.', 'audit_rendered_craft を変更前後に実行します。アイコンの線の太さと方式、画像の処理、図版の書体と色を見ます。') },
      { evidence: 'rendered', test: L('Capture the page at the same viewport with decorations hidden and shown, and list what each decoration adds.', '같은 뷰포트에서 장식을 숨긴 화면과 보인 화면을 캡처하고, 장식마다 무엇을 더하는지 적으세요.', '同じビューポートで装飾を隠した画面と表示した画面を撮り、装飾ごとに何を加えるかを書きます。') },
    ],
    examples: [
      { surface: 'navigation', before: L('1.5px outline icons beside 2px outline and filled icons.', '1.5px 선형 아이콘 옆에 2px 선형과 채움형 아이콘이 있습니다.', '1.5px の線アイコンの横に 2px の線アイコンと塗りアイコンがあります。'), after: L('One 1.5px outline set, filled only for the current item.', '1.5px 선형 세트 하나, 현재 항목만 채움형입니다.', '1.5px の線のセット一つで、現在の項目だけ塗りにします。') },
      { surface: 'landing-page', before: L('A diagram labelled in another typeface with off-palette colors.', '도표의 라벨이 다른 글꼴이고 색도 팔레트 밖입니다.', '図のラベルが別の書体で、色もパレットの外です。'), after: L('The diagram uses the page’s label face and the accent hue.', '도표가 페이지 라벨 글꼴과 강조 색상을 씁니다.', '図がページのラベル書体と強調色を使います。') },
    ],
    checks: ['craft-icon-consistency', 'craft-image-treatment', 'craft-figure-match', 'craft-decoration-purpose'],
  },
  {
    id: 'reference-calibration', category: 'craft', name: L('Calibrate against references', '참고 사이트로 맞추기', '参考サイトで合わせる'),
    principle: L(
      'Measure real values on two or three well-made pages that do the same job, compare them with your page at the same viewport, and act on each large difference or keep it with a reason.',
      '같은 일을 하는 잘 만든 페이지 두세 곳에서 실제 값을 재고, 같은 뷰포트에서 내 페이지와 비교합니다. 큰 차이는 고치거나 이유를 적고 유지합니다.',
      '同じ役目を持つよくできたページ二、三件で実際の値を測り、同じビューポートで自分のページと比べます。大きな差は直すか、理由を書いて残します。'),
    concerns: ['consistency', 'balance'], surfaces: ['global'], relatedPrincipleIds: ['fidelity-follows-certainty'],
    sourceIds: ['competitive-evaluation', 'user-testing'],
    observe: [L('Pick references for the same page role with search_design_references; capture each full page at the same viewports and run the same craft measurement on them and on your page.',
      'search_design_references로 같은 페이지 역할의 참고 사이트를 고르세요. 각 페이지를 같은 뷰포트에서 끝까지 캡처하고, 같은 craft 측정을 참고 사이트와 내 페이지에 실행하세요.',
      'search_design_references で同じページ役割の参考サイトを選びます。各ページを同じビューポートで最後まで撮り、同じ craft の測定を参考サイトと自分のページに実行します。')],
    decisions: [
      {
        when: L('Your page differs from the references by a wide margin in display size, size ratio, tracking, leading, accent share or spacing count.', '내 페이지가 큰 제목 크기, 크기 비율, 자간, 행간, 강조색 비율, 간격 값의 수에서 참고 사이트와 크게 다릅니다.', '自分のページが、大見出しのサイズ、サイズ比、字間、行送り、強調色の比率、余白の値の数で参考サイトと大きく違います。'),
        change: L('Move the value toward the reference range, or record why your content needs the difference.', '값을 참고 범위 쪽으로 옮기거나, 내용상 그 차이가 필요한 이유를 기록하세요.', '値を参考の範囲に寄せるか、内容上その差が必要な理由を記録します。'),
        instead: L('Do not copy a reference’s typeface, copy, imagery or identity; borrow measured relationships only.', '참고 사이트의 글꼴·문구·이미지·정체성을 베끼지 마세요. 잰 관계만 빌려 오세요.', '参考サイトの書体・文言・画像・アイデンティティを写さないでください。測った関係だけを借ります。'),
      },
      {
        when: L('The page passes its checks but looks plain or crude next to the references.', '페이지가 검사는 통과하지만 참고 사이트 옆에서 초라하거나 거칠어 보입니다.', 'ページは検査を通るのに、参考サイトの横では貧弱か粗く見えます。'),
        change: L('Place the pages side by side at the same scale, find the region that falls short (often the imagery or the opening), and change the structure rather than polishing values.', '같은 축척으로 나란히 놓고 모자란 영역(흔히 이미지나 첫 화면)을 찾으세요. 값을 다듬기보다 구조를 바꾸세요.', '同じ縮尺で並べ、足りない領域(多くは画像や最初の画面)を探します。値を磨くより構造を変えます。'),
        instead: L('A reference comparison is a research input, not proof of quality; report it as an expert comparison.', '참고 비교는 조사 자료이지 품질의 증거가 아닙니다. 전문가 비교로 보고하세요.', '参考比較は調査材料であって品質の証拠ではありません。専門家による比較として報告します。'),
      },
    ],
    preserve: L('Keep the product’s task, content and identity; references inform relationships, not branding.', '제품의 과업·내용·정체성을 유지하세요. 참고 사이트는 관계를 알려 줄 뿐 브랜드를 정하지 않습니다.', '製品の課題・内容・アイデンティティを保ちます。参考サイトは関係を教えるだけで、ブランドは決めません。'),
    compare: [{ evidence: 'rendered', test: L('A board of the page and its references at the same viewport and scale, with the craft measurement differences and the decision taken on each.', '같은 뷰포트·축척으로 내 페이지와 참고 사이트를 나란히 놓은 보드에, craft 측정 차이와 차이마다 내린 결정을 함께 적으세요.', '同じビューポート・縮尺で自分のページと参考サイトを並べたボードに、craft の測定差と差ごとの判断を書き添えます。') }],
    examples: [
      { surface: 'landing-page', before: L('A 40px headline against references at 64–80px, with no reason recorded.', '참고 사이트는 64~80px인데 제목이 40px이고 이유가 없습니다.', '参考サイトは64〜80pxなのに見出しが40pxで、理由がありません。'), after: L('The headline goes to 64px; the board shows the three pages side by side.', '제목을 64px로 키웠고, 보드에 세 페이지를 나란히 보여 줍니다.', '見出しを64pxにし、ボードに三つのページを並べます。') },
      { surface: 'content', before: L('Korean body leading of 1.4 against references at 1.6–1.7.', '참고 사이트는 1.6~1.7인데 한글 본문 행간이 1.4입니다.', '参考サイトは1.6〜1.7なのに韓国語本文の行送りが1.4です。'), after: L('Leading 1.65 closes the difference.', '행간 1.65로 차이를 줄였습니다.', '行送り1.65で差を縮めました。') },
    ],
    checks: ['craft-reference-match'],
  },
];
