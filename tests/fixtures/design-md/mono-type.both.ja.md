---
version: alpha
name: "Mono Type (web-stylebook · mono-type)"
description: "等幅文字で描いた輪郭の上でレンズを動かします。白黒を反転しても文字の位置は変わりません。"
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

等幅文字で描いた輪郭の上でレンズを動かします。白黒を反転しても文字の位置は変わりません。 色や装飾に頼らず、タイポグラフィそのものがUIになります。

web-stylebook-mcpがmono-typeスタイルから生成したファイルです。値は固定したビジュアル契約(revision fnv1a:3ad0dea66d7e7f14)から取得しています。このファイルはライトテーマを記述します。 ダークテーマはこのファイルにありません。2つ目のファイルが必要な場合はcolorMode "dark"で再度リクエストしてください。

ビジュアルプロフィール: fixed character cells, monochrome specimens, a movable lens。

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

意図した書体: Mono or grotesk type with strict weights。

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

### ページ構造

- **ファーストビュー:** A pinned specimen stage on the near-black #101110 canvas: a 176svh run holds a 100svh sticky stage. A header row clamp(70px, 10svh, 108px) tall on a 1px #474845 rule is a 1fr auto 1fr grid with a 'Typeset ↘' link at the left, the wordmark centred (DM Mono 500 at clamp(16px, 1.65vw, 28px), upper case, tracked .15em, a small pixel glyph between its two words) and an Invert toggle with a half-filled 16px disc at the right. The field below shows the subject, a moth, printed entirely in characters on a canvas min(76vw, 110svh) wide at aspect-ratio 1.36, centred at 60% across and 48% down, with a round lens magnifying the characters under it. A muted 'Specimen 01 / 02' kicker sits top left, a '1 ch' coordinate readout and a tick scale hold the right edge, and the specimen's name in DM Mono 400 at clamp(94px, min(12.2vw, 17svh), 250px)/0.82 with -0.117em tracking anchors the bottom left above its Latin name. No photograph and no hue.
- **グリッド:** Everything aligns to one page margin of 4.3vw (5.6vw when the screen is taller than wide). The stage is composed by absolute positions inside a field inset from the header to a 10svh bottom bar, not by columns, and one character cell is the unit of the drawing: 234 columns on wide screens, 156 under 600px. Below the stage, a 1.08fr | 1fr section with a 3vw gap and 8vw vertical padding pairs the reprinted detail with its controls and collapses to one column in portrait. Each band is split from the next by a 1px rule in #474845, or #b7b9b2 when inverted.
- **密度:** Low: one specimen fills the screen for 176svh of scroll, and the only text on the stage is the giant name and 12-14px labels pinned to its corners. The texture comes from thousands of characters rather than copy, and the Typeset section gives its single control group a whole viewport (min-height 90svh).
- **タイプスケール:** DM Mono 400 sets everything on show as type: the specimen name at clamp(94px, min(12.2vw, 17svh), 250px)/0.82 with -0.117em, the Typeset heading at min(6vw, 112px)/1 with -0.09em, the character field at clamp(28px, 3vw, 56px) with -0.05em, the wordmark at 500 in clamp(16px, 1.65vw, 28px) upper case tracked .15em, and kicker, readout and labels at 12-15px. Inter 400 is kept for the one explanatory paragraph at 16px/1.7, held to 26em. Hierarchy is size and grey only: ink #f3f2eb, secondary #aeafa9 and rules #474845 on #101110, inverting to #151514, #50514f and #b7b9b2 on #efeee8.
- **セクション順:**
  1. Header row: Typeset link, centred tracked wordmark and an Invert toggle over a 1px rule
  2. Pinned specimen: the character-set silhouette, the lens, kicker, coordinate readout, tick scale and the giant name
  3. Specimen bar on a 1px top rule: ○ / ● buttons for the two specimens and a 'Set your own type ↓' link
  4. Typeset: a detail of the subject reprinted in the reader's own characters beside heading, note, field and a Save .txt button
  5. Footer row: name and style on the left, a back-to-top link on the right
- **シグネチャームーブ:**
  - Silhouette printed from a character ramp: Proof that the picture is type: the image is built from real, copyable characters in one fixed pitch, which is exactly what a monospaced product or foundry has to show.
  - Scroll-driven character lens: Orientation at two scales: the reader sees the whole silhouette and, under the lens, the individual characters and their coordinates.
  - Detail reprinted in the reader's characters: Capabilities in use: the reader sets their own characters into the same grid and takes the result away, so the face is tried rather than described.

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

- Do: 無彩色だけを使い、強調は太さ・大きさ・余白で行ってください。 (スタイル規則 accent-hues)
- Do: 柔らかい影を外し、このスタイルのように罫線・枠線・単色の面で面を分けてください。 (スタイル規則 shadow-blur)
- Do: カード・パネル・ボタン・入力欄・画像の角丸を0px以下にしてください。 (スタイル規則 corner-radius)
- Do: 見出しには等幅書体を使ってください。 (スタイル規則 typeface)
- Don't: グラデーションの塊に重ねた中央揃えヒーロー (パターン gradient-blob-hero)
- Don't: テキストだけを中央に積んだ冒頭 (パターン centered-stack-hero)
- Don't: ストック写真のヒーロー (パターン stock-photo-hero)
- Don't: ロゴの帯 (パターン logo-strip)
- Don't: 漠然とした「○○に信頼されています」帯 (パターン trusted-by-band)
- Don't: アイコン付き機能カード (パターン icon-feature-grid)
- Don't: お客様の声カルーセル (パターン testimonial-carousel)
- Don't: 漠然とした締めのCTAバナー (パターン closing-cta-banner)
- Don't: 汎用SaaSページの骨格 (パターン generic-saas-skeleton)
