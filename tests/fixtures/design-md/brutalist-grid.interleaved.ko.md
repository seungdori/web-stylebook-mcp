---
name: "Brutalist Grid (web-stylebook · brutalist-grid)"
description: "Raw print in one heavy ink: blunt letters the size of a wall, thick rules, nothing softened. Loud, and honest about it."
---

# Brutalist Grid

## Overview

Raw print in one heavy ink: blunt letters the size of a wall, thick rules, nothing softened. Loud, and honest about it.

web-stylebook-mcp가 brutalist-grid 스타일로 만든 파일입니다. 값은 고정한 시각 계약(revision fnv1a:df89dfddb49dd388)에서 가져왔습니다. 이 파일은 라이트 테마를 담습니다.

### 스타일의 모습

이 내용은 요소가 어떻게 보이는지만 정합니다. 무엇을 어디에 둘지는 페이지마다 그 내용을 보고 정하세요.

- **색:** Raw stock, dense ink and flat shocks of colour laid on like paint: the accent and var(--chosen).
  - 토큰 외에 쓰는 CSS 변수: --chosen: #ffdc36
- **글자:** Anton capitals, enormous, at 0.9 line height so that lines nearly touch. Overpass Mono at 16px/1.6 beside them, plain as a typed note.
- **표면:** Bare stock, flat ink, coarse grain. Dry and matt all over.
- **모양:** Square and heavy, with rules 3-5px thick that neighbours share.
- **여백:** Packed tight, or one thing blown up until it crowds out the rest.
- **움직임:** Hard switches in one or two steps, like a shutter.
- **이미지:** Hard, colourless photographs with a lot of contrast, cropped until a part of something becomes a pattern.
- **만드는 방법:**
  - Shared rules: 4px solid in the text colour, with negative margins of the same width so that lines do not double.
  - Stretched capitals: SVG text with textLength and lengthAdjust="spacingAndGlyphs"; a hollow version has fill none and a 2.4px stroke.
  - Photographs: grayscale(1) contrast(1.15), with grain left in.
  - Hard switch: background and text trade places in 120ms with steps(2, end).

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

### 제품 랜딩 페이지의 필수 요소

모양은 스타일에 맞게 바꾸되 빼지 마세요. 첫 화면 항목은 모두 스크롤하기 전에 보여야 합니다.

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

- Don't: 그라디언트 얼룩 위의 가운데 정렬 히어로 (패턴 gradient-blob-hero)
- Don't: 텍스트만 가운데로 쌓은 첫 화면 (패턴 centered-stack-hero)
- Don't: 스톡 사진 히어로 (패턴 stock-photo-hero)
- Don't: 로고 띠 (패턴 logo-strip)
- Don't: 막연한 “○○가 신뢰하는” 띠 (패턴 trusted-by-band)
- Don't: 아이콘 기능 카드 (패턴 icon-feature-grid)
- Don't: 후기 캐러셀 (패턴 testimonial-carousel)
- Don't: 막연한 마무리 CTA 배너 (패턴 closing-cta-banner)
- Don't: 일반 SaaS 페이지 골격 (패턴 generic-saas-skeleton)
