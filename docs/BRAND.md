# Shikii Brand Identity

How Shikii looks, and why. This complements [DESIGN.md](DESIGN.md) and the brand guides of its siblings, [Engawa](https://github.com/bowo-prasetyo/engawa/blob/main/docs/BRAND.md), [Tsugite](https://github.com/bowo-prasetyo/tsugite/blob/main/docs/BRAND.md), [Ishizue](https://github.com/bowo-prasetyo/ishizue/blob/main/docs/BRAND.md) and [Tsumugi](https://github.com/bowo-prasetyo/tsumugi/blob/main/docs/BRAND.md).

<p>
  <img src="brand/lockup.svg" alt="Shikii 敷居: the mark beside the wordmark" width="278" height="64" />
  &nbsp;
  <img src="../public/icon.svg" alt="The Shikii icon tile" width="64" height="64" />
</p>

## 1. What the brand has to say

Engawa is the veranda to **rest**, Tsugite the bench to **gather and bind**, Ishizue the foundation to **stand**, Tsumugi the thread carried **out**. Shikii is the sill at the doorway, where you **pause before stepping in** among other people. Its identity has three jobs:

* **Be the house's fifth room.** Same paper and ink, same Mincho type, same pace and rules: no counts, no badges, nothing that pulls people back. Side by side the five icons are one family: a solid Kinari object on a dark tile, in straight edges, with one colour that is the room's own.
* **Show a doorway, not a rule.** The sill is where you slow down by yourself. Nothing in the mark says stop, enter, or forbidden: the door is neither shut nor flung open, but drawn half across, with room to look before you step.
* **Stay universal, and nobody else's symbol.** No torii, no national emblem, no religious sign, no script used as an emblem. The mark is part of the house, like its siblings' eave, pillar, stone and reel.

## 2. The mark

<p>
  <img src="brand/mark.svg" alt="The Shikii mark, for light grounds" width="96" height="96" />
  &nbsp;
  <img src="brand/mark-reversed.svg" alt="The Shikii mark, for dark grounds" width="96" height="96" style="background:#1a1b1e" />
</p>

A doorway seen from the front.

| Element | What it is | What it stands for |
|---|---|---|
| The frame | The *kamoi* (鴨居, lintel) and two posts, flush at the corners, in ink by day and Kinari by night | The room you are about to enter: someone else's space |
| The sliding panel | One solid *fusuma* panel drawn half across, standing in the sill's groove | The welcome is real but partly open: there is time to look before entering |
| The pull | The *hikite* (引手), a small recess at the panel's leading edge, showing the ground | Your hand's place: an invitation to open the door yourself, when you are ready |
| The open half | Empty ground between the post and the panel | *Ma* (間): the pause before stepping through |
| The sill | The *shikii* (敷居) itself, a long low bar in the accent colour, wider than the doorway | The place where you slow down by yourself. It is the room's colour because it is the app |

**Why the mark was redrawn (v2).** The first mark had a lintel reaching past both posts and an outlined panel crossed by one bar. Small, the overhanging lintel over two posts read as a *torii* or a gate, the very form [Engawa's guide](https://github.com/bowo-prasetyo/engawa/blob/main/docs/BRAND.md) rules out, and the outlined panel read as the character 日 (sun, day): a script used as an emblem. Its thin lines were also the lightest object among five solid Kinari marks. The lintel now ends flush with the posts, as a real doorframe does; the panel is solid, as its siblings' objects are; and the *hikite* says "door" without any other sign.

### Construction

Drawn on a 64-unit grid. The single source is [`src/brand/mark.js`](../src/brand/mark.js): [`BrandMark.vue`](../src/components/BrandMark.vue) draws the header mark from it, and `npm run brand` writes every SVG from it. `tests/brand.test.js` fails if a generated file falls out of step.

* Lintel: 48 × 6 at (8, 6), corner radius 1, ending flush with the outer edges of the posts. It never reaches past them (`tests/brand.test.js` checks).
* Posts: 6 × 40 at x = 8 and x = 50, from y = 10, tucked under the lintel so the corners are square.
* Panel: 17 × 36 at (31, 14), standing on the sill, 2 units clear of the lintel and the right post so it reads as a separate leaf. The open half, x = 14 to 31, is the same width.
* Pull: a 3 × 9 recess at (34, 28), near the panel's leading edge. It is cut out, not painted, so it always shows the ground behind the mark.
* Sill: 56 × 7 at (4, 50), radius 1.5, reaching 4 units past both posts.
* Rectangles only: no circles, curves or paths. The panel is four overlapping rectangles around the pull, so no seam shows at any size.

**Small-size mark** (`SMALL`, used by `public/favicon.svg` for 16 to 23 px): a heavier frame (8-unit lintel, 9-unit posts) and sill (10 units), the panel closed up against the frame because a 2-unit gap blurs below half a pixel, and a wider pull, so the open half and the sill still read at 16 px.

### Using the mark

* **Clear space:** at least one sill height (7 units) on every side.
* **Smallest size:** 24 px for the full mark; from 16 to 23 px use `public/favicon.svg`.
* **Colours:** frame and panel in ink (Sumi or the text colour) with a Sabi-asagi sill on light grounds; Kinari with a Mizu-asagi sill on dark grounds. Never colour the frame in the accent, close the panel or open it fully, fill the pull, draw a figure in the doorway, let the lintel overhang the posts, add a roof or a crossbar, or mirror the mark.
* **With the name:** 敷居 (Shippori Mincho SemiBold) then *Shikii* (Regular, muted, tracked 0.08 em) to the right, as in the app header and `docs/brand/lockup.svg`. In Japanese the Latin name may be left out.

<p>
  <img src="brand/lockup.svg" alt="The Shikii lockup for light grounds" width="278" height="64" />
  &nbsp;
  <img src="brand/lockup-reversed.svg" alt="The Shikii lockup for dark grounds" width="278" height="64" style="background:#1a1b1e" />
</p>

## 3. Colour

<img src="brand/palette.svg" alt="The palette: Washi, Kinari, Sumi, Sabi-asagi, Mizu-asagi, Tetsu and Bengara" width="784" height="96" />

**Shared with the siblings:** the grounds and supporting colours.

| Name | Hex | Role |
|---|---|---|
| **Washi** 和紙, paper | `#F7F4EB` | Day ground |
| **Kinari** 生成, unbleached cloth | `#ECE6D6` | Day raised surfaces; night text; the frame on dark grounds |
| **Sumi** 墨, ink | `#1A1B1E` | Night ground; the frame on light grounds |
| **Bengara** 弁柄, red ochre | `#8A3324` (night `#E59A8A`) | Warnings and destructive actions only |

**Shikii's own:** weathered blue-green, the colour of an old doorway.

| Name | Hex | Role |
|---|---|---|
| **Sabi-asagi** 錆浅葱, rusted pale-onion blue | `#2F5F62` | Day accent: links, primary buttons, focus ring, form controls, the sill under each card |
| **Mizu-asagi** 水浅葱, water pale-onion blue | `#93C4C1` | Night accent; the sill in the icon and on dark grounds |
| **Tetsu** 鉄色, iron blue-green | `#103A3C` | The icon tile; the installed app's title bar; the social card's ground |
| **Usu-asagi** 薄浅葱 | `#B9D3D0` | Muted text on Tetsu (social card only) |

**Why asagi.** *Asagi* blue-greens are the colours of worn cloth curtains (*noren*) and aged wood at an entrance, so they belong to the doorway. The hue is far from the siblings' accents (Engawa's lantern amber, Tsugite's gold, Ishizue's moss, Tsumugi's murasaki) and carries no meaning of warning, success or alarm.

**The tile among the five.** In OKLab, Tetsu has lightness 0.32 and chroma 0.045, at hue −160°, against Tsugite's Kon (0.30, 0.06, −96°), Ishizue's Koke-fuka (0.34, 0.04, 133°) and Tsumugi's Koki-murasaki (0.30, 0.06, −52°). It sits at the family's lightness and chroma, and its hue is the same as Sabi-asagi's, so the tile is the deep of the room's own colour, as Kon is of Ai and Koke-fuka of Koke.

**Why Tetsu was moved (v2).** The first tile, `#1F3634` (0.31, 0.03, −171°), was the greyest of the five, and its hue leaned toward Ishizue's moss (56° away, against 75° from Kon), so the two green-dark tiles were easy to confuse on a home screen. As Tsumugi did with Koki-murasaki, chroma was raised before lightness, and the hue was turned to sit evenly between its neighbours: 67° from Koke-fuka, 64° from Kon. It still holds Kinari at about 10 : 1.

**Proportions.** Mostly ground, then text, then a little blue-green. Sabi-asagi is never a large fill inside the app. Tetsu appears only in the icon, the installed title bar and the social card.

### Contrast (WCAG 2.2)

| Pair | Ratio |
|---|---|
| Sabi-asagi on Washi / surface `#FBF9F3` / Kinari | 6.51 / 6.80 / 5.74 |
| Washi on a Sabi-asagi button | 6.51 |
| Mizu-asagi on Sumi / soft `#24262A` / raised `#2D3035` | 8.94 / 7.87 / 6.88 |
| Sumi on a Mizu-asagi button | 8.94 |
| Kinari / Mizu-asagi / Usu-asagi on Tetsu (icon, social card) | 9.96 / 6.44 / 7.85 |

Text, muted text and Bengara values are the siblings' and keep their ratios. All pairs meet AA. `tests/brand.test.js` checks the accent pairs.

### In code

Named tokens at the top of [`src/styles/sanctuary.css`](../src/styles/sanctuary.css) (`--washi`, `--kinari`, `--sumi`, `--sabi-asagi`, `--mizu-asagi`, `--tetsu` …), the same values as `PALETTE` in [`src/brand/mark.js`](../src/brand/mark.js). Components use only the role tokens, which switch with the theme:

| Role token | Day (`washi`) | Night (`sumi`) |
|---|---|---|
| `--accent` | Sabi-asagi | Mizu-asagi |
| `--accent-soft` | Sabi-asagi at 12 % | Mizu-asagi at 14 % |
| `--selection` | Sabi-asagi at 22 % | Mizu-asagi at 28 % |
| `--danger` | Bengara | `#E59A8A` |

The browser's `theme-color` follows the theme (Washi by day, Sumi by night); the installed app's is Tetsu.

## 4. Typography

Shared with the siblings: **Shippori Mincho** (self-hosted subset, SIL OFL 1.1) for the wordmark, headings and the words of each card; the **system sans** for body text and everything the visitor writes; line height 1.8. `npm run fonts` rebuilds the subset from the interface text, the cards and the drafts.

## 5. Icons, favicon and social preview

`npm run brand` writes the SVG sources from `src/brand/mark.js`; `npm run icons` renders every PNG and `favicon.ico` from them (needs Playwright's Chromium); `npm run lockup` draws the lockups with the type as outlines (needs `pip install fonttools brotli`). Run them in that order.

| File | Use |
|---|---|
| `public/icon.svg` | Scalable app icon: the full mark on a rounded Tetsu tile |
| `public/favicon.svg` | The browser tab: the small-size mark on the same tile |
| `public/favicon.ico` | 16, 32 and 48 px |
| `public/apple-touch-icon.png` | 180 px, full bleed |
| `public/icon-192.png`, `icon-512.png` | Install icons |
| `public/icon-maskable-512.png` | Android adaptive icon; the mark inside the 80 % safe zone |
| `docs/brand/mark.svg`, `mark-reversed.svg` | The mark alone, for light and dark grounds |
| `docs/brand/lockup.svg`, `lockup-reversed.svg` | Mark and wordmark, type as outlines |
| `docs/brand/palette.svg` | The swatches above |
| `docs/brand/social-preview.png` (from `social-preview.svg`) | Link previews (`og:image`), 1280 × 640. Not precached |

<img src="brand/social-preview.png" alt="Shikii's social preview: the mark, 敷居 Shikii, and the tagline in English, Japanese and Indonesian on iron blue-green" width="640" height="320" />

The social preview is set on Tetsu, with a Mizu-asagi rule under the words, long and level as a sill. Its three lines are the subtitles of the page title in each language, read from `src/i18n`. A maintainer uploads the PNG under **Settings → General → Social preview** on GitHub.

## 6. Voice, briefly

Plain, warm and unhurried: "Pause at the threshold", "Another card", "Need a person?". Invitations, never instructions; no counts, streaks or scores; a misstep is something to look back on kindly. The full guide is [CONTENT.md](CONTENT.md).
