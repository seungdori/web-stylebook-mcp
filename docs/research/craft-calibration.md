# Craft checks: sources and calibration

`audit_rendered_craft` judges what the craft probe (`webstylebook://craft/probe.js`) measures on a rendered page
against bands in `src/craft/evaluate.ts` (`CRAFT_BANDS`). This note records where the bands come from and how
they were checked on 2026-11-27. The bands are authored starting values. A PASS means a measured value sits inside
its band, not that the page is beautiful.

## Sources

Each craft foundation (`src/foundations/craft.ts`) cites the pages below (`src/foundations/sources.ts`, reviewed
2026-11-27). Apple, Material and Google Fonts pages render with JavaScript, so they were read in a browser.

| Claim the bands rely on | Source | What the source supports |
|---|---|---|
| Tracking depends on size; small text opens up | Apple HIG Typography (SF Pro tracking table) | +0.041em at 6pt, 0 at 12pt, −0.026em at 17pt; the display cut is drawn tighter and takes positive tracking |
| Large text has tighter relative leading | Material 3 typescale tokens | Display large 57/64px (1.12), body large 16/24px (1.5); tracking −0.0044em on display large, +0.031em on body large |
| Body leading | Butterick, Line spacing | 120–145% of the font size |
| All caps need tracking | Butterick, Letterspacing | 5–12% extra; headline sizes are traditionally tracked tighter |
| Few heading levels | Butterick, Headings | two or three levels, the smallest visible change; weight and space can replace size |
| Few faces; a second face needs a job | Apple HIG Typography; Google Fonts Knowledge, Pairing typefaces | mixing many typefaces obscures hierarchy; a secondary face differs enough without competing |
| System faces lack a voice | Butterick, System fonts | overexposed; serviceable for everyday screen text |
| Matching apparent size across fonts | MDN font-size-adjust | scale a font to an x-height, cap height or ideographic height |
| Synthesized bold in CJK | MDN font-synthesis | CJK fonts often lack bold and italic; synthesis can impede legibility |
| Korean line breaks | W3C klreq (draft); CSS Text 3 word-break | spaces separate words; keep-all keeps Korean words whole; Hangul has no extra spacing by default |
| Balanced headings, short last lines | MDN text-wrap | balance for headings (Chromium six lines, Firefox ten); pretty reduces single short last lines |
| Color restraint | Apple HIG Color; IBM Carbon color | reserve color for emphasis such as status and primary actions |
| Icon consistency | Apple HIG Icons | one size, detail level, stroke weight and perspective; icon weight matches adjacent text |
| Reference comparison | NN/g Competitive usability evaluations | compare with two to four products as a research input, not a verdict |

No source gives a number for Korean display tracking or for how many spacing values a page may use. Those bands
come from the calibration below and are labelled authored.

## How the bands were checked

`scripts/craft-measure.mjs` drives a local headless Chrome over the DevTools protocol, scrolls each page to the end
and back so content revealed on scroll shows, runs the probe at 390 and 1440px, and runs `audit_rendered_craft`
with `pageRole: marketing-landing`.

1. **Planted defects.** `tests/fixtures/craft/pages/` holds a Korean-English content page and a dense Korean
   product screen, each with every planted defect, and a fixed version of each, plus a page painted in one brand
   color. Every planted defect is found at both widths (13 measured checks on the content page, 5 on the product
   screen). Both fixed pages pass every measured check. `tests/craft.test.ts` keeps these results.
2. **Well-made pages.** Eleven public pages, measured at both widths (22 measurements): Vercel, Linear, Stripe,
   Apple, Toss, Notion, GitHub, Figma, Daangn, 국내 사이트 A and its [비공개 미리보기]. Vercel and Apple return
   no finding, Linear one. Only Daangn returns FIX_NOW: a card title breaks inside a Korean word ("언제 / 일까요").
   The other findings are observations a person decides: near-identical heading sizes, a single word on a short
   last line, two accent hues, an illustration in other hues, Korean text in a default system face, a code face
   shown in a bold it does not load (Stripe).
3. **Script pairs.** Latin and Korean pairs measured at 100px. Pairs designed together sit at a Hangul-to-cap
   height ratio of 1.20–1.27 (Inter with Pretendard 1.20, Noto Sans with Noto Sans KR 1.27, IBM Plex Sans with Plex
   Sans KR 1.24). System and serif pairs sit at 1.22–1.36. A thin serif with a sans (Cormorant Garamond with Noto
   Sans KR) reads 1.45 and a stem ratio of 1.5; both fall outside the bands (1.08–1.40 height, 0.70–1.35 stem). The
   kana band reuses the Hangul band and was not calibrated separately.

## What calibration changed

| First band | Calibrated band | Why |
|---|---|---|
| 8 text sizes, near-duplicates from 13px | 12 sizes, 8 steps (sizes within 10% are one step), near-duplicates only for headings of 18px or more | well-made pages use 13/14/15px for labels and body; 6–9 steps are common |
| Latin body leading from 1.3 | from 1.2, body sizes up to 20px | Apple's 17px body runs at 1.24; Butterick's range starts at 120% |
| Small text tracking from −0.01em | from −0.02em | Inter at 12px commonly sits at −0.01em |
| All caps: any all-uppercase run of 3 letters | `text-transform: uppercase`, or an all-caps phrase of 6 letters or more | acronyms such as API or NEW are not all-caps settings |
| Spacing: 10 values cover 90%, 4px grid | 16 values cover 80%, half of the uses on a 2px grid | Vercel spaces on 2/6/12px; fluid spacing makes odd values |
| Icons: every SVG of 48px or less | square SVGs of 12–40px inside links, buttons and navigation, up to 12 shapes; mixed styles only when the minority is a fifth or more; up to 6 sizes | logos, illustrations and a few filled marks made every page look mixed |
| Images: at most 2 treatments | at most 2 shared treatments, and one covering half the images | one-off treatments on decorative images |
| Line collision: any overlap over 0.5px | over max(1.5px, 3% of the size) | advance boxes are wider than ink |
| Short last line: any paragraph up to 4 lines | paragraphs (`p`, `li`, `blockquote`, `figcaption`, `dd`) up to 3 lines whose last line is a single word under half the widest line; headings have their own check (below) | product cards and marquee labels are not prose |
| Korean vs Latin display tracking: any Latin heading | a Latin heading within 25% of the size, with 0.03em of slack | a 78px Korean heading was compared with a 36px Latin one |
| Kana: U+3040–30FF | kana letters only | a Korean "이사・운반" read as Japanese through the middle dot |
| Script pairs from any text | pairs from headings or running text, with 10 characters and 3 glyphs or more | a language picker on an English page made a Latin–Japanese pair |
| Canvas color from `html` only | `html`, else `body` | a page painted on `body` counted as neutral |
| Visible text: the element's own opacity | opacity multiplied down the tree; text under 0.05 counted as `hiddenChars`; under 120 measured characters, or more hidden than measured, turns a pass on the text checks into NOT_VERIFIED while findings on visible text stand | Toss reveals its content on scroll and measured 40 characters before the script scrolled |

## Heading last lines

After the site runs, headings moved to their own check, `craft-heading-last-line`: a heading's last line under 30%
of its longest line, or one word under half of it (`CRAFT_LINE_BANDS`, passed into the probe). The probe also says
whether the heading lacks `text-wrap: balance` or, for CJK text, `word-break: keep-all`. The site runs used a third
instead of 30% and reported these findings under `craft-line-breaks`. The new cutoff can only drop findings, so the
site counts above are upper bounds; the sites were not measured again. The planted content page leaves one Korean
word ("고르세요", 36% of the longest line) on a heading's last line at both widths; its fixed version passes with
`text-wrap: balance`.

## 국내 사이트 A as an example

국내 사이트 A went through about 40 rounds of the owner's feedback. Its measured values sit inside the bands:
Korean display text at −0.045 to −0.055em with line height 1.10–1.14, Korean body at 1.6–1.75, one accent hue on
about 0.1–0.2% of the page, square photos with one treatment. The remaining findings are three heading sizes within
7% of each other (28, 28.5 and 30px at 390px) and short last lines in a few paragraphs, which the owner can decide
on. That site's own choices (accent color, serif headings, dithered photos) are not rules here.

## Limits

- The probe reads the rendered page after `document.fonts.ready`. A face hidden behind a cross-origin stylesheet is
  still found by its `@font-face` rule; a local font with no rule is identified by name or by canvas width.
- Color area is computed from boxes, not pixels: images count as images, and text counts by characters.
- Decoration and reference comparison stay manual (`craft-decoration-purpose`, `craft-reference-match`).
