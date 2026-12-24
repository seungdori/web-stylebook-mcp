---
version: alpha
name: "Mono Type (web-stylebook · mono-type)"
description: "Everything is typed: one plain face, two tones and the steady beat of equal letters. Crowded, they make a picture."
colors:
  primary: "#151514"
  on-primary: "#efeee8"
  secondary: "#50514f"
  surface: "#efeee8"
  surface-container: "#fafaf6"
  surface-container-high: "#fafaf6"
  surface-variant: "#fafaf6"
  outline: "#151514"
  outline-variant: "#b7b9b2"
  accent: "#151514"
  on-accent: "#ffffff"
  accent-secondary: "#fafaf6"
  on-accent-secondary: "#151514"
  action-primary: "#151514"
  on-action-primary: "#ffffff"
  action-secondary: "#fafaf6"
  on-action-secondary: "#151514"
  link: "#151514"
  focus: "#151514"
typography:
  display:
    fontFamily: "'DM Mono', 'Noto Sans JP', monospace"
    fontSize: 15.625rem
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: -0.03em
  heading:
    fontFamily: "'DM Mono', 'Noto Sans JP', monospace"
    fontSize: 3.5rem
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: -0.03em
  subheading:
    fontFamily: "'DM Mono', 'Noto Sans JP', monospace"
    fontSize: 1.35rem
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: 0em
  body:
    fontFamily: "Inter, 'Apple SD Gothic Neo', 'Hiragino Sans', 'Noto Sans JP', sans-serif"
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.7
    letterSpacing: 0em
  small:
    fontFamily: "Inter, 'Apple SD Gothic Neo', 'Hiragino Sans', 'Noto Sans JP', sans-serif"
    fontSize: 0.875rem
    fontWeight: 400
    lineHeight: 1.7
    letterSpacing: 0em
  label:
    fontFamily: "Inter, 'Apple SD Gothic Neo', 'Hiragino Sans', 'Noto Sans JP', sans-serif"
    fontSize: 0.8125rem
    fontWeight: 700
    lineHeight: 1.65
    letterSpacing: 0em
  caption:
    fontFamily: "Inter, 'Apple SD Gothic Neo', 'Hiragino Sans', 'Noto Sans JP', sans-serif"
    fontSize: 0.75rem
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: 0em
  data:
    fontFamily: "'DM Mono', 'Noto Sans JP', monospace"
    fontSize: 0.875rem
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: 0em
    fontFeature: "\"tnum\""
rounded:
  sm: 0px
  md: 0px
  lg: 0px
spacing:
  unit: 4px
  stack: 20px
  gutter: 24px
  row: 44px
  section: 64px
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
---

# Mono Type

## Overview

Everything is typed: one plain face, two tones and the steady beat of equal letters. Crowded, they make a picture.

web-stylebook-mcpがmono-typeスタイルから生成したファイルです。値は固定したビジュアル契約(revision fnv1a:3ad0dea66d7e7f14)から取得しています。このファイルはライトテーマを記述します。ダークテーマはこのファイルにありません。2つ目のファイルが必要な場合はcolorMode "dark"で再度リクエストしてください。

### スタイルの見た目

ここで決めるのは見た目だけです。何をどこに置くかは、ページごとにその内容から決めてください。

- **色:** A ground, an ink and every step between them. The mood says what is typed on and with what.
- **文字:** DM Mono 400, from tiny to giant, pulled in to -0.117em at 0.82 line height when it is huge. Inter 16px/1.7 for long paragraphs.
- **表面:** Flat. Crowded characters such as # and M are the strongest tone, a lone dot the faintest.
- **形:** Everything falls on a grid one character wide.
- **余白:** Wide empty ground against dense patches of characters.
- **動き:** Characters swap in their cells in a single frame.
- **画像:** Pictures, charts and marks set in characters, or a photograph in the same two tones.
- **作り方:**
  - Tone to type: sample a one-tone image on a fixed grid, about 234 cells wide or 156 on a phone, and give each letter an opacity that follows the tone.
  - Or choose the character by tone from a ramp of about 10, faint to strong: . : + * i o e N M #
  - Draw it on a canvas or in a pre with line-height 1 and ligatures off, and keep the same words as real text for search and screen readers.

## Colors

トークン名はDESIGN.mdの慣例に従います。括弧内はcompose_design_tokensの役割名です。

- **primary** (text) `#151514`: 本文と見出し。
- **on-primary** (textInverse) `#efeee8`: インク色(primary)の面の上の文字。
- **secondary** (textMuted) `#50514f`: 補助テキスト: キャプション、メタデータ、ヘルプ。
- **surface** (canvas) `#efeee8`: ページ背景。
- **surface-container** (surface) `#fafaf6`: パネルとカード。
- **surface-container-high** (surfaceRaised) `#fafaf6`: 入力欄、メニュー、ポップオーバーなど浮いた面。
- **surface-variant** (surfaceMuted) `#fafaf6`: ホバー行、くぼみ、無効領域などの淡い面。
- **outline** (borderStrong) `#151514`: 常に見えている必要がある操作要素の境界。
- **outline-variant** (border) `#b7b9b2`: 区切り線と装飾線。
- **accent** (accent) `#151514`: スタイルを象徴するアクセント。
- **on-accent** (accentText) `#ffffff`: アクセントの上の文字。
- **accent-secondary** (accentSecondary) `#fafaf6`: 選択状態と補助的な面に使う補助アクセント。主要アクションには使いません。
- **on-accent-secondary** (accentSecondaryText) `#151514`: 補助アクセントの上の文字。
- **action-primary** (actionPrimary) `#151514`: 主ボタンの背景。
- **on-action-primary** (actionPrimaryText) `#ffffff`: 主ボタンのラベル。
- **action-secondary** (actionSecondary) `#fafaf6`: 副ボタンの背景。
- **on-action-secondary** (actionSecondaryText) `#151514`: 副ボタンのラベル。
- **link** (link) `#151514`: リンクの文字。
- **focus** (focus) `#151514`: フォーカス表示。

ステータス色(positive, caution, critical, info)はこのファイルにありません。compose_design_tokensから取得してください。

## Typography

- **display**: 'DM Mono', 'Noto Sans JP', monospace, ウェイト 400, 15.625rem, 行間 1.2, 字間 -0.03em, 可変サイズ 5.875–15.625rem、トークンは最大値, 行長 18ch, 段落間隔 0.15em
- **heading**: 'DM Mono', 'Noto Sans JP', monospace, ウェイト 400, 3.5rem, 行間 1.2, 字間 -0.03em, 可変サイズ 1.8–3.5rem、トークンは最大値, 行長 28ch, 段落間隔 0.4em
- **subheading**: 'DM Mono', 'Noto Sans JP', monospace, ウェイト 400, 1.35rem, 行間 1.65, 可変サイズ 1.15–1.35rem、トークンは最大値, 行長 36ch, 段落間隔 0.45em
- **body**: Inter, 'Apple SD Gothic Neo', 'Hiragino Sans', 'Noto Sans JP', sans-serif, ウェイト 400, 1rem, 行間 1.7, 行長 64ch, 段落間隔 0.8em
- **small**: Inter, 'Apple SD Gothic Neo', 'Hiragino Sans', 'Noto Sans JP', sans-serif, ウェイト 400, 0.875rem, 行間 1.7, 行長 68ch, 段落間隔 0.6em
- **label**: Inter, 'Apple SD Gothic Neo', 'Hiragino Sans', 'Noto Sans JP', sans-serif, ウェイト 700, 0.8125rem, 行間 1.65, 行長 24ch, 段落間隔 0em
- **caption**: Inter, 'Apple SD Gothic Neo', 'Hiragino Sans', 'Noto Sans JP', sans-serif, ウェイト 400, 0.75rem, 行間 1.65, 行長 60ch, 段落間隔 0.4em
- **data**: 'DM Mono', 'Noto Sans JP', monospace, ウェイト 400, 0.875rem, 行間 1.65, 等幅数字, 行長 70ch, 段落間隔 0.25em

## Layout

余白トークン: unit 4px, stack 20px, gutter 24px, row 44px, section 64px。 密度: comfortable。

## Shapes

すべての角が直角です。 枠線: 1px solid。

## Components

コンポーネントごとに文字色と、その文字が置かれる背景を示します。

- **body-canvas**: surfaceの上のprimary — Body copy on the page
- **body-panel**: surface-containerの上のprimary — Body copy in a panel
- **muted-panel**: surface-containerの上のsecondary — Supporting copy in a panel
- **button-primary**: action-primaryの上のon-action-primary — Primary button label
- **button-secondary**: action-secondaryの上のon-action-secondary — Secondary button label
- **input-placeholder**: surface-container-highの上のsecondary — Input placeholder
- **link-canvas**: surfaceの上のlink — Link text
- **selection**: accent-secondaryの上のon-accent-secondary — Selected item label
- **accent-fill**: accentの上のon-accent — アクセントの面の上の文字。
- **focus-ring**: focus — フォーカスリングの色。

文字ではない組み合わせです。背景と3:1のコントラストが必要です:
- surface-container-highの上のoutline — Essential input boundary
- surfaceの上のfocus — Focus indicator adjacent to canvas
- surface-containerの上のfocus — Focus indicator adjacent to panel
- surfaceの上のoutline-variant — Decorative separator, not a control boundary

## Do's and Don'ts

- Don't: グラデーションの塊に重ねた中央揃えヒーロー (パターン gradient-blob-hero)
- Don't: テキストだけを中央に積んだ冒頭 (パターン centered-stack-hero)
- Don't: ストック写真のヒーロー (パターン stock-photo-hero)
- Don't: ロゴの帯 (パターン logo-strip)
- Don't: 漠然とした「○○に信頼されています」帯 (パターン trusted-by-band)
- Don't: アイコン付き機能カード (パターン icon-feature-grid)
- Don't: お客様の声カルーセル (パターン testimonial-carousel)
- Don't: 漠然とした締めのCTAバナー (パターン closing-cta-banner)
- Don't: 汎用SaaSページの骨格 (パターン generic-saas-skeleton)
