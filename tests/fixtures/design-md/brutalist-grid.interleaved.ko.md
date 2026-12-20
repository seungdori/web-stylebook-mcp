---
name: "Brutalist Grid (web-stylebook · brutalist-grid)"
description: "흑백 콘크리트 입면에 속을 채운 제목과 윤곽선 제목을 맞붙입니다. 빨간 도장과 노란 안내 표식이 건축 기록으로 이끕니다."
---

# Brutalist Grid

## Overview

흑백 콘크리트 입면에 속을 채운 제목과 윤곽선 제목을 맞붙입니다. 빨간 도장과 노란 안내 표식이 건축 기록으로 이끕니다. 버스 터미널의 곡선이 반복되는 부분을 크게 잡습니다. 검은 선에 맞춰 사진과 캡션, 건물 수를 정렬합니다.

web-stylebook-mcp가 brutalist-grid 스타일로 만든 파일입니다. 값은 고정한 시각 계약(revision fnv1a:df89dfddb49dd388)에서 가져왔습니다. 이 파일은 라이트 테마를 담습니다.

시각 프로필: solid and outlined capitals, monochrome facade and red stamp, joined cells with black rules.

```yaml
version: alpha
```

## Colors

토큰 이름은 DESIGN.md 관례를 따릅니다. 괄호 안은 compose_design_tokens의 역할 이름입니다.

- **primary** (text) `#11110f`: 본문과 제목.
- **on-primary** (textInverse) `#f1efe8`: 잉크색(primary) 면 위의 글자.
- **secondary** (textMuted) `#4d4d49`: 보조 글자: 캡션, 메타데이터, 도움말.
- **surface** (canvas) `#f1efe8`: 페이지 배경.
- **surface-container** (surface) `#ffffff`: 패널과 카드.
- **surface-container-high** (surfaceRaised) `#ffffff`: 입력란, 메뉴, 팝오버처럼 떠 있는 면.
- **surface-variant** (surfaceMuted) `#ffffff`: 호버 행, 움푹한 영역, 비활성 영역 같은 옅은 면.
- **outline** (borderStrong) `#11110f`: 항상 보여야 하는 조작 요소 경계.
- **outline-variant** (border) `#11110f`: 구분선과 장식 선.
- **accent** (accent) `#e13217`: 스타일의 정체성 강조색.
- **on-accent** (accentText) `#000000`: 강조색 위의 글자.
- **accent-secondary** (accentSecondary) `#ffffff`: 선택 상태와 보조 면에 쓰는 보조 강조색. 주 행동에는 쓰지 않습니다.
- **on-accent-secondary** (accentSecondaryText) `#11110f`: 보조 강조색 위의 글자.
- **action-primary** (actionPrimary) `#e13217`: 주 버튼 배경.
- **on-action-primary** (actionPrimaryText) `#000000`: 주 버튼 라벨.
- **action-secondary** (actionSecondary) `#ffffff`: 보조 버튼 배경.
- **on-action-secondary** (actionSecondaryText) `#11110f`: 보조 버튼 라벨.
- **link** (link) `#e13217`: 링크 글자.
- **focus** (focus) `#e13217`: 포커스 표시.

상태 색(positive, caution, critical, info)은 이 파일에 없습니다. compose_design_tokens에서 가져오세요.

```yaml
colors:
  primary: "#11110f"
  on-primary: "#f1efe8"
  secondary: "#4d4d49"
  surface: "#f1efe8"
  surface-container: "#ffffff"
  surface-container-high: "#ffffff"
  surface-variant: "#ffffff"
  outline: "#11110f"
  outline-variant: "#11110f"
  accent: "#e13217"
  on-accent: "#000000"
  accent-secondary: "#ffffff"
  on-accent-secondary: "#11110f"
  action-primary: "#e13217"
  on-action-primary: "#000000"
  action-secondary: "#ffffff"
  on-action-secondary: "#11110f"
  link: "#e13217"
  focus: "#e13217"
```

## Typography

의도한 서체: Use condensed Anton capitals for CONCRETE INDEX. Outline INDEX and set dates and catalogue references in Overpass Mono.

- **display**: 'Anton', 'Black Han Sans', 'Impact', 'Arial Narrow', sans-serif, 굵기 400, 4.5rem, 줄 간격 1.2, 유동 크기 2.5–4.5rem, 토큰은 최댓값, word-break keep-all, 행 길이 18ch, 문단 간격 0.15em
- **heading**: 'Anton', 'Black Han Sans', 'Impact', 'Arial Narrow', sans-serif, 굵기 400, 1.89rem, 줄 간격 1.2, 유동 크기 1.8–1.89rem, 토큰은 최댓값, word-break keep-all, 행 길이 28ch, 문단 간격 0.4em
- **subheading**: 'Anton', 'Black Han Sans', 'Impact', 'Arial Narrow', sans-serif, 굵기 400, 1.35rem, 줄 간격 1.65, 유동 크기 1.15–1.35rem, 토큰은 최댓값, word-break keep-all, 행 길이 36ch, 문단 간격 0.45em
- **body**: 'Overpass Mono', 'Noto Sans KR', ui-monospace, 'SFMono-Regular', Menlo, monospace, 굵기 400, 1rem, 줄 간격 1.65, word-break keep-all, 행 길이 64ch, 문단 간격 0.8em
- **small**: 'Overpass Mono', 'Noto Sans KR', ui-monospace, 'SFMono-Regular', Menlo, monospace, 굵기 400, 0.875rem, 줄 간격 1.65, word-break keep-all, 행 길이 68ch, 문단 간격 0.6em
- **label**: 'Overpass Mono', 'Noto Sans KR', ui-monospace, 'SFMono-Regular', Menlo, monospace, 굵기 600, 0.8125rem, 줄 간격 1.65, word-break keep-all, 행 길이 24ch, 문단 간격 0em
- **caption**: 'Overpass Mono', 'Noto Sans KR', ui-monospace, 'SFMono-Regular', Menlo, monospace, 굵기 400, 0.75rem, 줄 간격 1.65, word-break keep-all, 행 길이 60ch, 문단 간격 0.4em
- **data**: 'Overpass Mono', 'Noto Sans KR', ui-monospace, 'SFMono-Regular', Menlo, monospace, 굵기 400, 0.875rem, 줄 간격 1.65, 고정폭 숫자, word-break keep-all, 행 길이 70ch, 문단 간격 0.25em

```yaml
typography:
  display:
    fontFamily: "'Anton', 'Black Han Sans', 'Impact', 'Arial Narrow', sans-serif"
    fontSize: 4.5rem
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: 0em
  heading:
    fontFamily: "'Anton', 'Black Han Sans', 'Impact', 'Arial Narrow', sans-serif"
    fontSize: 1.89rem
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: 0em
  subheading:
    fontFamily: "'Anton', 'Black Han Sans', 'Impact', 'Arial Narrow', sans-serif"
    fontSize: 1.35rem
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: 0em
  body:
    fontFamily: "'Overpass Mono', 'Noto Sans KR', ui-monospace, 'SFMono-Regular', Menlo, monospace"
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: 0em
  small:
    fontFamily: "'Overpass Mono', 'Noto Sans KR', ui-monospace, 'SFMono-Regular', Menlo, monospace"
    fontSize: 0.875rem
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: 0em
  label:
    fontFamily: "'Overpass Mono', 'Noto Sans KR', ui-monospace, 'SFMono-Regular', Menlo, monospace"
    fontSize: 0.8125rem
    fontWeight: 600
    lineHeight: 1.65
    letterSpacing: 0em
  caption:
    fontFamily: "'Overpass Mono', 'Noto Sans KR', ui-monospace, 'SFMono-Regular', Menlo, monospace"
    fontSize: 0.75rem
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: 0em
  data:
    fontFamily: "'Overpass Mono', 'Noto Sans KR', ui-monospace, 'SFMono-Regular', Menlo, monospace"
    fontSize: 0.875rem
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: 0em
    fontFeature: "\"tnum\""
```

## Layout

간격 토큰: unit 4px, stack 20px, gutter 24px, row 44px, section 48px. 밀도: comfortable.

### 페이지 구조

- **첫 화면:** A full-width cover on the #f1efe8 ground, padded 1.65vw 3.1vw 0, under a 55px header row ruled 3px top and bottom: a yellow #ffdc36 mark cell 13.8cqw wide with the three-bar logo and CI® in Anton 24px, the archive line in mono, nav cells split by 2px rules and the last one filled ink. Under it the name runs edge to edge as one SVG text line in Anton (133px in a 1000-unit viewBox, stretched with textLength), the first word solid and the second drawn as a 2.4px outline. Then a 3px-framed feature on a 2.22fr | 1fr grid: a monochrome photograph of the featured record cropped tight to a repeating structural detail, an ink plate with the figure number and record id (FIG. 01 / CI-0419) in its top-left corner and a caption row on a 3px rule, beside an index column of two Anton counts at 6.7cqw on 2px rules, the date range and intro, and a yellow 'Explore the archive ↓' cell. A red stamp (4px frame with an inset 2px ring, rotated -12deg) overlaps the photograph's right edge. No colour on the photograph and no centred stack.
- **그리드:** The cover spans min(100vw, 1800px), pads 3.1vw at the sides and sizes its type in cqw against its own width; its feature is a 2.22fr | 1fr grid in a 3px frame (1.9fr | 1fr under 1020px), and under 740px the counts drop below the caption as two equal columns with the intro and the Explore cell spanning both. Below the cover, one white sheet in a 5px ink frame stacks every block on a 4px ink top rule with no gap. Inside a block, content sits on repeat(12, minmax(0, 1fr)) with a 24px column gap and explicit spans (1-6 beside 7-12, 1-5 beside 6-12); blocks that sit side by side are split by a 4px border-right, and proportional rows use fr shares such as 731fr 341fr 212fr.
- **밀도:** Medium-high: the cover fits the name, the photograph, both counts and the intro into one screen with no gaps between its cells, and below it the sheet's blocks butt against each other on 4px rules. Whitespace lives inside each block as clamp(18px, 3.4vw, 40px) side padding; table cells pad 11px 14px 12px, filter toggles stand 58px tall and pager keys 46px, so a screen of the sheet holds the bars, the shares and the first listing rows.
- **타입 스케일:** Anton at its one weight sets the name, counts, captions, headings, years and button words: the stretched name at 133px in its viewBox, the cover counts at 6.7cqw/0.98 with -0.035em, the photograph caption at 2.25cqw in capitals, section headings at clamp(2.5rem, 5.4vw, 4.5rem)/0.9 with 0.005em tracking, the open record's name at clamp(2.5rem, 12vw, 9rem)/0.92, the selected year at clamp(64px, 9vw, 130px), state counts at clamp(3rem, 5vw, 4.25rem) and the readers count at clamp(4.5rem, 9vw, 7.5rem). Overpass Mono at 400, 500 and 600 types every record field, label, paragraph and control at 1rem/1.6, and the dates and catalogue references on the cover drop to 13px with 0.018em tracking.
- **섹션 순서:**
  1. Cover header: yellow mark cell, mono archive line, nav cells on 2px rules and an ink Search cell
  2. Name line: the first word solid and the second outlined, stretched to the full width
  3. Feature: captioned monochrome photograph and stamp beside two counts, the intro and a yellow Explore cell
  4. Ink band: a year slider over 35 bars, then state blocks as wide as their share and an ink news line
  5. Browse: heading and note on a 6/6 split, a search row, a ruled filter bar, a fixed-layout listing table and a pager
  6. Record sheet: the name over the photograph with a stamp, a yellow facts block beside the history, then a ruled plan drawing
  7. Submit: overlapping ink, yellow and red slabs, then the footer on the 12-column grid
- **시그니처 무브:**
  - Stretched solid-and-outline name over a captioned photograph: Opens on the archive's own evidence: one real building, its catalogue number and the size of the index, read as a filed plate rather than a centred headline over a stock image.
  - Year slider over share-width state blocks: Proof: the record counts are drawn at their true proportions and can be read year by year, so the reader sees the size and split of the archive before reading a single row.
  - Ruled filter bar over a fixed-layout listing: Capabilities: search and narrowing by country, decade and state are laid out as one ruled record form, so every option and its count is visible at once.

### 제품 랜딩 페이지의 필수 요소

스타일은 이 요소의 모양을 바꿀 수 있지만 빼면 안 됩니다. 첫 화면 항목은 모두 첫 화면에 넣으세요.

- **코드 예시**: 첫 화면: 첫 섹션 안이나 그 위, 첫 스크롤 전. 실제 코드 조각이나 설치 명령을 pre나 code 요소에 보여 주세요.
- **문서 링크**: 첫 화면: 첫 섹션 안이나 그 위, 첫 스크롤 전. 헤더나 첫 섹션에서 문서나 API 레퍼런스로 가는 링크를 두세요.

```yaml
spacing:
  unit: 4px
  stack: 20px
  gutter: 24px
  row: 44px
  section: 48px
```

## Shapes

모든 모서리가 직각입니다. 테두리: 4px solid.

```yaml
rounded:
  sm: 0px
  md: 0px
  lg: 0px
```

## Components

컴포넌트마다 글자색과 그 글자가 놓이는 배경을 적었습니다.

- **body-canvas**: surface 위의 primary — Body copy on the page
- **body-panel**: surface-container 위의 primary — Body copy in a panel
- **muted-panel**: surface-container 위의 secondary — Supporting copy in a panel
- **button-primary**: action-primary 위의 on-action-primary — Primary button label
- **button-secondary**: action-secondary 위의 on-action-secondary — Secondary button label
- **input-placeholder**: surface-container-high 위의 secondary — Input placeholder
- **link-canvas**: surface 위의 link — Link text
- **selection**: accent-secondary 위의 on-accent-secondary — Selected item label
- **accent-fill**: accent 위의 on-accent — 강조색 면 위의 글자.
- **focus-ring**: focus — 포커스 링 색.

글자가 아닌 쌍입니다. 배경과 3:1 대비가 필요합니다:
- surface-container-high 위의 outline — Essential input boundary
- surface 위의 focus — Focus indicator adjacent to canvas
- surface-container 위의 focus — Focus indicator adjacent to panel
- surface 위의 outline-variant — Decorative separator, not a control boundary

```yaml
components:
  body-canvas:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
  body-panel:
    backgroundColor: "{colors.surface-container}"
    textColor: "{colors.primary}"
  muted-panel:
    backgroundColor: "{colors.surface-container}"
    textColor: "{colors.secondary}"
  button-primary:
    backgroundColor: "{colors.action-primary}"
    textColor: "{colors.on-action-primary}"
  button-secondary:
    backgroundColor: "{colors.action-secondary}"
    textColor: "{colors.on-action-secondary}"
  input-placeholder:
    backgroundColor: "{colors.surface-container-high}"
    textColor: "{colors.secondary}"
  link-canvas:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.link}"
  selection:
    backgroundColor: "{colors.accent-secondary}"
    textColor: "{colors.on-accent-secondary}"
  accent-fill:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
  focus-ring:
    backgroundColor: "{colors.focus}"
```

## Do's and Don'ts

- Do: 카드·패널·버튼·입력란·이미지의 모서리 반경을 0px 이하로 두세요. (스타일 규칙 corner-radius)
- Do: 부드러운 그림자를 빼세요. 이 스타일처럼 선·테두리·단색 면으로 표면을 나누세요. (스타일 규칙 shadow-blur)
- Do: 반복되는 카드는 단색 면에 두세요. 그라디언트는 한 영역에만 쓰세요. (스타일 규칙 gradient-fill)
- Do: 본문에는 고정폭 글꼴을 쓰세요. (스타일 규칙 typeface)
- Don't: 그라디언트 얼룩 위의 가운데 정렬 히어로 (패턴 gradient-blob-hero)
- Don't: 텍스트만 가운데로 쌓은 첫 화면 (패턴 centered-stack-hero)
- Don't: 스톡 사진 히어로 (패턴 stock-photo-hero)
- Don't: 로고 띠 (패턴 logo-strip)
- Don't: 막연한 “○○가 신뢰하는” 띠 (패턴 trusted-by-band)
- Don't: 아이콘 기능 카드 (패턴 icon-feature-grid)
- Don't: 후기 캐러셀 (패턴 testimonial-carousel)
- Don't: 막연한 마무리 CTA 배너 (패턴 closing-cta-banner)
- Don't: 일반 SaaS 페이지 골격 (패턴 generic-saas-skeleton)
