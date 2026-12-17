# Shikii 敷居

*Pause at the threshold.*

<img src="public/icon.svg" alt="The Shikii icon: a doorway with a half-open shoji panel above a long sill" width="72" height="72" />

Shikii is a quiet, private web app for the moments before stepping into someone else's space: arriving somewhere new, a conversation, being a guest or a host, a shared room, or putting a misstep right. Each day it offers a **Threshold card**: something to notice, why it matters, and one gentle move to try. Cards describe settings, never peoples, and invite rather than instruct.

If you like, you keep private **Field notes**: something you noticed, words you want to remember, or a stumble you are looking back on kindly. You can lock them with a passcode, save a backup, and clear everything.

No accounts, no tracking, no streaks or scores. Everything stays in your browser, and it works offline.

**Live (once released):** https://bowo-prasetyo.github.io/shikii/ · [日本語](https://bowo-prasetyo.github.io/shikii/ja/) · [Bahasa Indonesia](https://bowo-prasetyo.github.io/shikii/id/)

> **Status: Phase 1, not yet released.** The app is built, but the deck in `public/data/thresholds.json` is empty until the first cards pass review in all three languages (see [docs/drafts/REVIEW.md](docs/drafts/REVIEW.md)). While the deck is empty, the deploy workflow skips building and publishing, with a note in the run summary. The Japanese and Indonesian interface text also awaits review by fluent readers.

## The sanctuary suite

Shikii is the fifth of five sibling apps, sharing one look, one set of privacy rules and one web address:

* [Engawa 縁側](https://github.com/bowo-prasetyo/engawa): the veranda, for resting at the end of the day.
* [Tsugite 継手](https://github.com/bowo-prasetyo/tsugite): the joinery, for binding small fragments into creative work.
* [Ishizue 礎](https://github.com/bowo-prasetyo/ishizue): the foundation stone, for steadying yourself in loud moments.
* [Tsumugi 紡ぎ](https://github.com/bowo-prasetyo/tsumugi): the spun thread, for weaving reflection and care into daily life.
* **Shikii 敷居**: the sill at the doorway, for crossing into shared spaces with care.

## Inspiration

A *shikii* is the grooved wooden sill at the entrance of a Japanese room, where sliding doors glide and where you pause naturally before stepping in. *Shikii ga takai* (敷居が高い), "the threshold is high", describes a place or person that feels too daunting to approach; Shikii hopes to lower that threshold. The care for local custom comes from the way tradition remembers the Wali Songo of Java: meeting people inside their own culture, through courtesy, hospitality and patience, rather than asking them to leave it at the door. These are described as tradition, not historical record, and the app itself is non-religious.

**Shikii is not a rulebook, and not a medical or clinical tool.** Its *Need a person?* page lists verified helplines, kept in step with Engawa's.

## Development

```bash
npm ci
```

```bash
npm run dev
```

To see the app with the draft cards (development server only; they are never built into the app):

```bash
npm run dev:drafts
```

```bash
npm run check
```

`npm run check` validates the data files, runs the tests and builds. Other scripts:

| Script | What it does |
|---|---|
| `npm run validate:upstream` | Also checks `public/data/support.json` against Engawa's |
| `npm run validate:release` | As above, and fails while the deck is empty; the deploy workflow runs it once there are cards |
| `npm run sync:support` | Copies `support.json` from Engawa, the source of truth |
| `npm run fonts` | Rebuilds the Shippori Mincho subset (needs `pip install fonttools brotli`) |
| `npm run brand` | Writes the SVG icons, marks, palette and social preview from `src/brand/mark.js` |
| `npm run icons` | Renders the PNG icons, `favicon.ico` and social preview (needs Playwright) |

## Documents

* [docs/DESIGN.md](docs/DESIGN.md): the design.
* [docs/CONTENT.md](docs/CONTENT.md): how cards are written, reviewed, shipped and retired.
* [docs/BRAND.md](docs/BRAND.md): the mark, colour and type.
* [docs/drafts/](docs/drafts/): the first cards, waiting for review.

## License

[Mozilla Public License 2.0](LICENSE). Shippori Mincho is under the SIL Open Font License 1.1 (`src/assets/fonts/OFL.txt`).
