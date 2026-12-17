# Software Design Document: *Shikii* (敷居) — A Quiet Companion for Attentive Presence Across Thresholds

| | |
|---|---|
| **Document version** | 1.1 (Review revisions: lock storage, card framing, content review, repair safety, suite scope; see §8) |
| **Status** | Concept / Phase 1 ready for implementation |
| **Companion projects** | [*Engawa*](https://github.com/bowo-prasetyo/engawa) (縁側), [*Tsugite*](https://github.com/bowo-prasetyo/tsugite) (継手), [*Ishizue*](https://github.com/bowo-prasetyo/ishizue) (礎), and [*Tsumugi*](https://github.com/bowo-prasetyo/tsumugi) (紡ぎ) — part of the same open-source sanctuary suite |
| **License** | MPL-2.0 |
| **Target hosting** | GitHub Pages (static, client-only) |
| **Core stack** | Vue 3 (Composition API), Vue Router (hash mode), Vite, IndexedDB, Service Worker (PWA) |

---

## 1. Name & Philosophy

### 1.1 Why *Shikii* (敷居)?

In traditional Japanese wooden architecture, the ***shikii*** is the grooved wooden threshold sill laid across the floor at the entrance of a room or doorway—the physical line where sliding doors (*shōji* or *fusuma*) glide and where one pauses naturally before stepping from one space into another. In traditional etiquette, one steps *over* the *shikii* rather than treading heavily upon it, out of quiet respect for the craft of the house and the people inside.

The name bridges both pillars of the fifth sibling in the sanctuary suite:

1. **The Power of *Adab* (Effortless Cultural Fluency):** In the Wali Songo's *dakwah kultural*, *adab* is not a rigid list of table manners or cultural gatekeeping. It is an inner posture of humility, attentiveness, and grace—knowing how to enter someone else's world without trampling what they hold dear, reading unspoken cues with warmth, and recovering gently when one missteps.
2. **The Threshold Sill (*Shikii*):** Living across cultures—whether as a newcomer in Japan, an Indonesian navigating unfamiliar social spaces, or anyone crossing between different households, workplaces, and traditions—means crossing thresholds every day. *Shikii* is a quiet pause at the doorway: noticing the room, softening one's rush, and stepping across with care.

The word also lives in an everyday idiom: ***敷居が高い*** (*shikii ga takai*, "the threshold is high") describes the feeling that a place or a person is too intimidating to approach—that one might not be welcome, or might not know how to behave. *Shikii*'s quiet purpose is to **lower that threshold**: not by teaching rules, but by making the doorway feel less daunting.

Together, the five open-source applications form one complete architectural sanctuary. The first four turn mostly inward—resting, making, steadying, reflecting and caring—while *Shikii* is the first about moving gracefully through *other people's* spaces:

* ***Engawa* (縁側):** The veranda — where you sit and breathe in unhurried evening stillness.
* ***Tsugite* (継手):** The joinery — where you gather and bind small everyday fragments into creative works.
* ***Ishizue* (礎):** The foundation stone — where you set your weight down and steady yourself in the middle of noise.
* ***Tsumugi* (紡ぎ):** The spun thread — where inward reflection and outward care are twisted into one continuous rhythm.
* ***Shikii* (敷居):** The threshold sill — where you pause, notice the space before you, and step across customs and conversations with quiet grace (*adab*).

### 1.2 Inspiration vs. In-App Tone

* **Inspiration (README & documentation):** Drawn from the Wali Songo's practice of *adab*—meeting diverse communities on their own cultural terms with respect, curiosity, and unforced warmth—paired with Japanese architectural awareness (*shikii*, *uchi-soto* inside/outside awareness, *kikubari* attentive consideration, and *ma*). Traditional attributions are described as tradition rather than historical record.
* **In-app content:** Universal, warm, observant, and non-religious. Visitors of any background can use *Shikii* as a private pocket companion for navigating unfamiliar spaces, subtle social cues, and cross-cultural moments without feeling lectured, judged, or stereotyped.
* **Not an etiquette rulebook or therapy tool:** *Shikii* never presents "10 rules you must never break" or claims psychological/medical authority. Every prompt frames cultural fluency as **curiosity, attentiveness, and gentle repair**, not perfection.

### 1.3 Core Design Principles

* **Zero-server sovereignty:** No accounts, no cloud database, no analytics, no public social feeds, and no connections between visitors. Everything stays strictly on the visitor's device.
* **Zero-weight, offline-first arrival:** Pure static web app using standard browser capabilities (`IndexedDB`, `localStorage`, Service Worker) with zero AI model downloads and instant startup—usable quietly right outside a doorway or on a train before arriving.
* **Curiosity over anxiety:** Cross-cultural life often triggers fear of "doing the wrong thing." Prompts are written to lower anxiety—explaining *why* a gesture feels warm and reminding visitors that sincerity matters more than flawless form.
* **Graceful repair after a misstep:** True *adab* includes knowing how to recover when you realize you missed a cue or spoke too fast. *Shikii* gives equal weight to before-the-threshold awareness and after-the-moment reflection without shame.
* **A good neighbor on a shared origin:** Hosted on the same GitHub Pages origin as *Engawa*, *Tsugite*, *Ishizue*, and *Tsumugi*, strictly isolating its IndexedDB database, `localStorage` keys, and Cache Storage (§2.2).
* **Unhurried & guilt-free:** No streaks, no "fluency scores," no quizzes, and no notifications.

---

## 2. System Architecture

Like *Engawa*, *Ishizue*, and *Tsumugi*, *Shikii* is compiled by Vite into purely static assets hosted on GitHub Pages. It requires no external APIs, no AI runtimes, and no runtime network switches: `index.html` enforces `connect-src 'self'` at all times.

### 2.1 High-Level Architecture

```
+------------------------------------------------------------------------+
|                         Visitor's Web Browser                          |
|                                                                        |
|  index.html  (CSP: connect-src 'self', static & immutable)             |
|  +------------------------------------------------------------------+  |
|  |            Vue 3 SPA + Vue Router (Hash Mode), Vite              |  |
|  |  [Threshold (Home)] | [Field Notes] | [Repair & Grace] | [About] |  |
|  +------------------------------------------------------------------+  |
|       |                        |                        |              |
|       v                        v                        v              |
|  +-----------+         +---------------+        +---------------+      |
|  | IndexedDB |         | localStorage  |        | Service       |      |
|  | "shikii"  |         | "shikii:*"    |        | Worker        |      |
|  | database  |         | preferences   |        | (Offline PWA) |      |
|  +-----------+         +---------------+        +---------------+      |
+------------------------------------------------------------------------+
```

### 2.2 Sharing an Origin with the Four Sibling Apps

GitHub Pages serves all five projects from `https://bowo-prasetyo.github.io` (`/engawa/`, `/tsugite/`, `/ishizue/`, `/tsumugi/`, and `/shikii/`). Because browsers partition storage **by origin rather than path**, *Shikii* enforces strict namespace boundaries:

| Storage | *Shikii* uses | Rule |
|---|---|---|
| IndexedDB | database named `shikii` | Never open, upgrade, or delete `engawa`, `tsugite`, `ishizue`, or `tsumugi`. |
| `localStorage` | keys prefixed `shikii:` | Never call `localStorage.clear()`; clear by `shikii:` prefix only. |
| Cache Storage | caches prefixed `shikii-` (PWA plugin `cacheId: "shikii"`) | Never delete caches by enumerating `caches.keys()` without filtering by `shikii-`. |
| Service Worker | scope `./` (i.e. `/shikii/`) | Never register at the origin root (`/`); one worker scoped to `/shikii/` covers all three language pages (§2.4). |
| HTTP | — | Never send `Clear-Site-Data`. |

**"Clear all local data"** deletes only the `shikii` database, `shikii:` keys, and `shikii-` caches, with plain confirmation copy.

**Cross-repo isolation tests & sibling links:**
* `shikii/tests/isolation.test.js` seeds *Engawa*-, *Tsugite*-, *Ishizue*-, and *Tsumugi*-shaped data (databases, prefixed keys, prefixed caches), runs *Shikii*'s clear-all, and asserts that all four neighbors survive intact.
* Small follow-up PRs in *Engawa*, *Tsugite*, *Ishizue*, and *Tsumugi* add `shikii` seed entries to their `isolation.test.js` suites and add *Shikii* (with language pages `['ja', 'id']`) to their `siblings.js` and About pages. These PRs are tracked as a separate **suite milestone** (§7) so that *Shikii*'s own release is not blocked on four other repositories.

**Suite scope: the quintet is complete.** Every new sibling adds work to all existing ones (isolation seeds, `siblings.js`, About copy, and often a *Tsugite* bridge)—four follow-up PRs per sibling at this size. *Shikii* is intended as the fifth and final room of the sanctuary. If a sixth app is ever proposed, the suite should first extract the sibling list and isolation fixtures into one shared, byte-checked source (in the same way `support.json` is synced from *Engawa*) before adding it.

### 2.3 Canonical `support.json` Parity

As in *Ishizue* and *Tsumugi*, *Engawa*'s `public/data/support.json` remains the single source of truth for verified human/crisis support contacts:

* `scripts/sync-support.js` copies `support.json` from *Engawa* into `public/data/support.json`.
* `scripts/validate-data.js` and CI (`validate.yml`) verify schema validity and byte parity against *Engawa*'s default branch.

### 2.4 Per-Language Pages (`./`, `./ja/`, `./id/`)

Following *Engawa*, *Tsugite*, and *Tsumugi*, *Shikii* builds three static entry points from `index.html` via `scripts/locale-pages.js`:

| Address | Language | `<html>` |
|---|---|---|
| `/shikii/` | English (also `x-default`) | `lang="en"` |
| `/shikii/ja/` | 日本語 | `lang="ja" data-locale="ja"` |
| `/shikii/id/` | Bahasa Indonesia | `lang="id" data-locale="id"` |

* Each page carries localized `<title>`, meta description, `<noscript>` fallback, `canonical` + `hreflang` links, Open Graph tags, and is listed in `sitemap.xml`.
* A language page always renders in its own locale (`<html data-locale>`); switching language in the UI updates `shikii:locale` and transitions via `history.replaceState` while preserving the hash route.
* `dataUrl(name)` resolves `public/data/<name>` relative to the app root so subpaths never 404 on JSON fetches, and a single Service Worker scoped to the app root `/shikii/` (never the origin root, §2.2) precaches all three language pages for offline use.

---

## 3. Data Model (`shikii` IndexedDB & `localStorage`)

Every record and backup carries `schemaVersion`. The database is created at version 1 with both `notes` and `postures` stores so Phase 2 requires no schema migration.

### 3.1 Field Notes (`notes` store in `shikii` IndexedDB)

Private observations recorded by the visitor—things noticed in shared spaces, subtle customs, hospitable gestures received, or reflections after a misstep.

```json
{
  "schemaVersion": 1,
  "id": "note-uuid",
  "createdAt": 1797142020000,
  "updatedAt": 1797142020000,
  "thresholdId": "th-entering-quietly",
  "kind": "observation",
  "context": "Noticed how the shopkeeper paused with both hands when handing back change instead of rushing.",
  "takeaway": "Slowing down by half a second turns a routine exchange into genuine respect.",
  "locale": "en"
}
```

* **`kind`:** `"observation"` (something noticed or learned), `"grace"` (reflecting on a small misstep with kindness and perspective), or `"phrase"` (a gentle wording or greeting the visitor wants to remember).
* **`thresholdId`:** optional link to a curated Threshold card, or `null` for freeform notes.
* **Privacy:** All text fields are optional (at least one non-empty), trimmed, and capped at 2000 characters. The interface never asks for real names or identifying details.
* **Deliberately structured:** Field Notes are the suite's fourth private notebook (after *Engawa*'s journal, *Tsugite*'s scraps, and *Tsumugi*'s thread log). What keeps them distinct is their shape—a `kind`, a short `context`, and a `takeaway`—so the form stays two small fields rather than growing into a free-form journal.

### 3.2 Personal Postures (`postures` store in `shikii` IndexedDB)

Short personal reminders written by the visitor—simple inner anchors to carry before stepping into a busy, unfamiliar, or delicate situation.

```json
{
  "schemaVersion": 1,
  "id": "posture-uuid",
  "createdAt": 1797142020000,
  "updatedAt": 1797142020000,
  "text": "Listen first, leave space for silence, and let sincerity carry what words cannot.",
  "pinned": true,
  "locale": "en"
}
```

* At most one posture is `pinned` at a time (updated in a single IndexedDB transaction) and displayed softly on the Threshold home screen.
* `text` is trimmed and capped at 280 characters.

### 3.3 Curated Threshold Cards (`public/data/thresholds.json`)

```json
{
  "schemaVersion": 1,
  "thresholds": [
    {
      "id": "th-unspoken-pause",
      "situation": "conversation",
      "whereOften": null,
      "notice": {
        "en": "Notice the brief silence after someone finishes speaking before you answer.",
        "ja": "…",
        "id": "…"
      },
      "whyItMatters": {
        "en": "In many settings, a pause is not awkwardness—it is room for the other person's words to settle.",
        "ja": "…",
        "id": "…"
      },
      "gentleMove": {
        "en": "Take one quiet breath before replying, or soften a disagreement with curiosity first.",
        "ja": "…",
        "id": "…"
      }
    },
    {
      "id": "th-shoes-at-the-step",
      "situation": "arrival",
      "whereOften": {
        "en": "In many homes in Japan and Indonesia, and some workplaces and places of worship",
        "ja": "…",
        "id": "…"
      },
      "notice": { "en": "Notice whether shoes are resting by the step or the door as you arrive.", "ja": "…", "id": "…" },
      "whyItMatters": { "en": "Keeping the outside world's dust at the doorway is a way of caring for the space where people sit, eat, and rest.", "ja": "…", "id": "…" },
      "gentleMove": { "en": "If you are unsure, pause and follow what others do—or simply ask; a sincere question is always welcome.", "ja": "…", "id": "…" }
    }
  ],
  "retiredIds": []
}
```

* **`situation`:** `"arrival"` (entering a room, home, or gathering), `"conversation"` (speaking, listening, silence, indirectness), `"hospitality"` (receiving or offering care/gifts), `"shared-space"` (transit, neighborhood, public quiet), or `"repair"` (recovering after a misunderstanding).
* Every card has three parts: **What to Notice** (`notice`), **Why It Matters** (`whyItMatters`—human warmth rather than rigid rules), and **A Gentle Move** (`gentleMove`—an optional, low-pressure way to respond).
* **`whereOften` (optional):** Many real threshold moments are rooted in particular places (removing shoes at a *genkan*, *salim* to an elder). Rather than either hiding that or presenting a local custom as universal, a card may name **the settings where a moment is often met**—places, not peoples ("In many homes in Japan and Indonesia…"). It is shown as a soft line above the card and is `null` for moments common across most settings. It must never describe what a nationality or group "always" or "never" does (§4.1, rule 2).
* **Stable IDs:** Card `id`s are permanent because Field Notes reference them through `thresholdId`. An ID is never renamed or reused; a card that is withdrawn moves its ID to `retiredIds`, and notes pointing to it fall back gracefully to freeform display. `data.test.js` checks that IDs are unique, that no ID appears in both lists, and that every ID in `tests/fixtures/threshold-ids.json` (the record of every ID ever shipped) is still present in one of the two lists.

### 3.4 Preferences (`localStorage` under `shikii:*`)

| Key | Values | Default |
|---|---|---|
| `shikii:locale` | `"en" \| "ja" \| "id"` | from browser language, else `"en"`; overridden on `./ja/` and `./id/` |
| `shikii:theme` | `"system" \| "washi" \| "sumi"` | `"system"` |
| `shikii:situation` | `"all" \| "arrival" \| "conversation" \| "hospitality" \| "shared-space" \| "repair"` | `"all"` |
| `shikii:notesLock` | absent (lock off), or `{ "salt", "iterations", "hash" }` — a salted PBKDF2-SHA-256 hash of the passcode (§3.6) | absent |

### 3.5 Export Format & Schema Versioning

* JSON backups use `{ "app": "shikii", "schemaVersion": N, "exportedAt": ms, "notes": [...], "postures": [...] }`.
* Import accepts any version up to the current one and migrates forward; newer schema versions are refused cleanly with a clear message, and duplicate IDs are skipped rather than overwritten.
* Clean Markdown export formats Field Notes chronologically without judgmental labels.

### 3.6 The Field Notes Lock (`services/lock.js`)

The optional lock follows *Tsumugi*'s `src/services/lock.js`, the suite's most recent lock implementation:

* **A privacy screen, not encryption.** It guards against someone who picks up an unlocked device. Field Notes remain readable to anyone with access to the browser's storage, and the lock screen and About page say so in plain words.
* Only a salted PBKDF2-SHA-256 hash of the passcode is kept (Web Crypto, 200,000 iterations, minimum passcode length 4), stored as the value of `shikii:notesLock`. The lock is "on" exactly when that key exists; turning it off removes the key.
* There is no passcode recovery. A forgotten passcode is handled by "Clear all Shikii data" (§2.2), and the setup screen suggests exporting a backup first.
* The lock also gates JSON and Markdown export, so the screen cannot be bypassed by exporting.

---

## 4. Incremental Feature Design

### 4.1 Phase 1: The Threshold & Field Notes (`/#/`) — *Attentive Arrival*

* **Inspiration:** Pausing at the *shikii* to notice the space and people around you before stepping forward.
* **Core Experience:**
  * **The Threshold (`/#/`):** Opens directly to a calm, uncluttered Threshold card showing one everyday cultural or relational moment (*What to Notice*, *Why It Matters*, and *A Gentle Move*), paired with the visitor's pinned **Personal Posture** (if set).
  * **Situation Filter & Shuffle:** Visitors can filter cards by everyday context (*Arrival*, *Conversation*, *Hospitality*, *Shared Space*, *Repair*) or draw another card without pressure.
  * **Personal Field Notes (`/#/notes`):** A private notebook to record observations (`observation`), gentle wording/phrases (`phrase`), or reflections after a misunderstanding (`grace`), with an optional privacy lock (`NotesLock.vue` backed by `services/lock.js`, adapted from *Tsumugi*'s lock; §3.6).
  * **Local Ownership & Support:** Versioned JSON export/import, Markdown export (with a plain privacy reminder before downloading), `navigator.storage.persist()`, one-click "Clear all Shikii data" (§2.2), and an accessible `/#/support` link backed by synced `support.json`.

#### Rules for Curated Threshold Cards

To avoid cultural stereotyping or anxiety-inducing "do/don't" lists, every card in `thresholds.json` follows four editorial rules:
1. **Explain the human warmth (`whyItMatters`), never "because that's the rule."**
2. **Name settings, never peoples.** Avoid sweeping generalizations ("Japanese people always…" or "Indonesians never…"); describe situations and intentions ("In many quiet spaces…", "When someone offers care…"). Where a moment really is rooted in particular places, say so honestly through `whereOften` ("In many homes in Japan and Indonesia…") rather than presenting a local custom as universal.
3. **Keep gestures light and accessible**—requiring no special props, money, or advanced language fluency.
4. **Normalize imperfection**—never frame a cultural misstep as moral failure.

These rules, the review process, and the ID policy live in `docs/CONTENT.md` (§4.4) so they travel with the data rather than only with this design.

### 4.2 Phase 2: Graceful Repair & Personal Postures (`/#/repair`) — *Recovering With Warmth*

* **Inspiration:** True *adab* shines brightest when things do not go smoothly—when words come out clumsy, a cue is missed, or someone feels embarrassed in an unfamiliar environment.
* **Core Experience:**
  * **Personal Postures Manager (`/#/postures`):** Write, edit, and pin a single guiding posture sentence to keep visible on the Threshold home screen.
  * **"After a Misstep" Gentle Walk-Through (`/#/repair`):** A calm, four-step self-guided reflection for moments after an awkward exchange or cultural misunderstanding:
    1. *Set down the sting:* Acknowledge embarrassment without harsh self-criticism.
    2. *Separate intent from form:* Remember that sincere goodwill matters even when form was clumsy.
    3. *Notice what was learned:* One small, neutral observation for next time.
    4. *Optional small repair:* If appropriate, a simple, non-defensive gesture (a brief thank-you, a warm nod, or letting it rest)—with an option to save a neutral takeaway to Field Notes (as `kind: "grace"`) or discard everything.
  * **A quiet door to human support:** Step 1 can meet someone who is carrying far more than a social stumble. Every step of the walk-through shows a small, unobtrusive link—"If this feels heavier than a misstep, people are here to help"—to `/#/support`, matching how *Engawa*, *Ishizue*, and *Tsumugi* surface support. The walk-through never asks about mood, never scores distress, and never claims to be care.

### 4.3 Phase 3: Cross-Cultural Lens & Suite Interoperability (`/#/lens`) — *Connecting the Sanctuary*

* **Inspiration:** Carrying everyday cultural observations into creative reflection without turning people's real lives into public content.
* **Core Experience:**
  * **Everyday Bridges Deck (`bridges.json`):** Static, thoughtful reflections on shared human values across cultures—such as how *omotenashi* / *kikubari* (attentive hospitality), *tepa selira* (empathetic restraint and putting oneself in another's shoes), and *salam / aisatsu* (warm greeting) echo one another across Japan, Indonesia, and wider daily life.
  * **Echoes, not equivalences:** Just as traditional attributions are described as tradition rather than historical record (§1.2), Bridges present these values as *resonances* that rhyme with one another, never as translations or claims that they mean the same thing. Each bridge also notes, briefly, one way the two differ.
  * **Optional Fragment Export to *Tsugite*:** Visitors who also use *Tsugite* can export selected Field Notes (visitor-chosen text capped at 280 characters, never exposing third-party names unless the visitor explicitly chooses that text) as a *Tsugite*-compatible fragment file (`{ "app": "shikii", "kind": "tsugite-fragments", "schemaVersion": 1, "fragments": [...] }`), following the exact shared-fixture contract pattern used by *Ishizue* and *Tsumugi* (`docs/TSUGITE_CONTRACT.md` mirrored in *Tsugite*'s `docs/SHIKII_BRIDGE.md`).

---

### 4.4 Content Stewardship (`docs/CONTENT.md`)

`thresholds.json` and `bridges.json` in three languages are most of what *Shikii* is; the code around them is small. `docs/CONTENT.md` is written before the first cards and covers:

* **The editorial rules** (§4.1) with a short good/poor example for each.
* **Writing in each language, not translating into it.** Every card is drafted in one language and then re-voiced—not literally translated—in the other two, so that ja and id copy reads as natural, warm writing. Each card's ja and id text is read by a fluent reader before it ships, with a simple checklist: does it sound natural, does it stereotype, would a host from that setting recognize it kindly?
* **Review notes in pull requests,** not in the data: who read which language, and any concerns raised. Cards awaiting a reader stay out of `thresholds.json`.
* **The ID policy** (§3.3): permanent IDs, `retiredIds`, and the `threshold-ids.json` record.
* **A small starting deck:** Phase 1 ships with a modest set (around four to six cards per situation) of carefully reviewed cards rather than a large unreviewed one.

## 5. Repository Structure

```text
shikii/
├── index.html                    # strict CSP: connect-src 'self'
├── vite.config.js                # relative base, CSP plugin, PWA plugin (cacheId "shikii")
├── package.json
├── docs/
│   ├── DESIGN.md                 # this document
│   ├── CONTENT.md                # editorial rules, language review, card ID policy (§4.4)
│   ├── BRAND.md                  # mark, palette, lockup; consistent with the siblings
│   ├── brand/                    # mark.svg, mark-reversed.svg, palette.svg, social-preview.svg
│   └── TSUGITE_CONTRACT.md       # Phase 3: fragment export shape, mirrored in Tsugite's SHIKII_BRIDGE.md
├── public/
│   ├── icon.svg, icon-*.png, apple-touch-icon.png, favicon.ico
│   └── data/
│       ├── thresholds.json       # curated situational adab cards (en, ja, id)
│       ├── bridges.json          # Phase 3 cross-cultural value reflections (en, ja, id)
│       └── support.json          # synced copy of Engawa's file (§2.3); never edited here
├── src/
│   ├── main.js, App.vue, router.js
│   ├── styles/sanctuary.css      # shared palette & typography across all five apps
│   ├── assets/fonts/             # subsetted Shippori Mincho + OFL.txt
│   ├── i18n/                     # UI strings (en, ja, id) incl. meta.* page text & pages.js
│   ├── components/
│   │   ├── AppHeader.vue
│   │   ├── BrandMark.vue
│   │   ├── ThresholdCard.vue     # Notice / Why It Matters / Gentle Move card
│   │   └── NotesLock.vue         # optional Field Notes lock screen (uses services/lock.js)
│   ├── services/
│   │   ├── storage.js            # IndexedDB "shikii" (notes & postures stores) & migrations
│   │   ├── settings.js           # localStorage, "shikii:" prefix only
│   │   ├── clear.js              # prefix-only clear-all (§2.2)
│   │   ├── lock.js               # Field Notes lock: salted PBKDF2 hash (§3.6), after Tsumugi
│   │   ├── exporter.js           # versioned JSON, Markdown & Phase 3 Tsugite fragment export
│   │   ├── thresholds.js         # loading, situation filter, shuffle
│   │   ├── siblings.js           # absolute links to Engawa, Tsugite, Ishizue & Tsumugi
│   │   ├── support.js            # reads synced support.json
│   │   └── updates.js            # service-worker update prompt
│   └── views/
│       ├── ThresholdView.vue     # Home: situational Threshold card & pinned Posture
│       ├── NotesView.vue         # Personal Field Notes (observation, phrase, grace)
│       ├── RepairView.vue        # Phase 2: "After a Misstep" walk-through & Postures manager
│       ├── LensView.vue          # Phase 3: Cross-cultural value reflections (bridges.json)
│       ├── SupportView.vue       # Crisis & human support directory
│       ├── AboutView.vue         # Philosophy, privacy, non-prescriptive tone, shared origin
│       └── NotFoundView.vue
├── tests/
│   ├── isolation.test.js         # clear-all leaves Engawa, Tsugite, Ishizue & Tsumugi intact
│   ├── storage.test.js           # stores, migrations, atomic Posture pinning
│   ├── exporter.test.js          # JSON/Markdown export/import round trip & migrations
│   ├── data.test.js              # thresholds.json shape, locales, field lengths, stable IDs (CONTENT.md)
│   ├── lock.test.js              # passcode hashing, verify, wrong passcode, removal
│   ├── csp.test.js               # built index.html has connect-src 'self'; worker URL check
│   ├── i18n.test.js              # every key present in en, ja, id
│   ├── fonts.test.js             # font subset covers all ja strings
│   ├── siblings.test.js          # sibling URLs & language pages
│   ├── pages.test.js             # built ./, ./ja/, ./id/: lang, title, canonical, hreflang, sitemap
│   ├── updates.test.js
│   ├── fixtures/
│   │   ├── threshold-ids.json    # every card ID ever shipped (§3.3)
│   │   └── shikii-for-tsugite.json   # Phase 3: shared with Tsugite
│   └── tsugite-contract.test.js  # Phase 3: exported fragment shape
├── scripts/
│   ├── sync-support.js           # copy support.json from Engawa (§2.3)
│   ├── locale-pages.js           # Vite plugin: per-language pages & sitemap.xml (§2.4)
│   ├── subset-fonts.py           # subset Shippori Mincho to the characters in use
│   ├── build-icons.js
│   └── validate-data.js          # JSON schema, support.json parity, font-subset coverage
└── .github/workflows/
    ├── validate.yml
    └── deploy.yml
```

---

## 6. Privacy, Security & Solo-Maintainer Safety

* **Zero visitor connections:** Like *Engawa*, *Tsugite*, *Ishizue*, and *Tsumugi*, *Shikii* has no user accounts, no public feeds, no analytics, and no peer-to-peer communication.
* **Immutable strict CSP:** `connect-src 'self'` is enforced at build time and never loosened. Zero external API calls or model downloads occur.
* **Good neighbor on a shared origin:** Strictly scoped to the `shikii` database, `shikii:` keys, and `shikii-` caches, verified by cross-repository isolation tests across all five repositories (§2.2).
* **Privacy around real-world encounters:** Field Notes may describe everyday interactions; *Shikii* never asks for names, offers the optional `NotesLock` (an honest privacy screen, not encryption; §3.6), and displays a clear privacy reminder before JSON or Markdown export.
* **Anti-stereotyping & non-clinical care:** Cards explain human warmth rather than rigid etiquette dogma, name settings rather than peoples, and are read by fluent reviewers before shipping (§4.1, §4.4); the repair walk-through keeps a quiet link to human support at every step (§4.2), and crisis support resources stay synced with *Engawa* (§2.3).
* **Shared visual language across the quintet:** Uses the *washi* (`#F7F4EB`) and *sumi* (`#1A1B1E`) palette, subsetted *Shippori Mincho* typography, WCAG 2.2 AA contrast, and `prefers-reduced-motion` support so all five apps form one harmonious sanctuary.

---

## 7. Implementation Roadmap & Exit Criteria

1. **Phase 1: The Threshold & Field Notes.** `docs/CONTENT.md` and a small, reviewed starting deck of Threshold cards (`thresholds.json`), Personal Field Notes (`notes` store in `shikii` IndexedDB) with optional `NotesLock`, versioned JSON and Markdown export/import, synced `support.json`, `en`/`ja`/`id` localization, sibling links, offline PWA support, and per-language pages (`./`, `./ja/`, `./id/`).
   * *Exit criteria:* zero external network requests; works offline after first visit on every language page; `pages.test.js` verifies built pages and `sitemap.xml`; export/import round trip and schema migration verified; `isolation.test.js` proves clearing *Shikii* leaves all four sibling apps untouched; `lock.test.js` passes and export is unavailable while locked; `data.test.js` enforces stable, unique card IDs; every shipped card's ja and id text has been read by a fluent reader (§4.4); `support.json` parity check passes in CI.
   * **Suite milestone (tracked separately, does not block Phase 1):** isolation tests, `siblings.js`, and About pages updated in *Engawa*, *Tsugite*, *Ishizue*, and *Tsumugi* (§2.2). *Shikii* links to its siblings from its first release; the siblings link back as their follow-up PRs land.
2. **Phase 2: Graceful Repair & Personal Postures.** Personal Postures (`postures` store) pinned to the Threshold home screen, plus the non-judgmental "After a Misstep" reflection walk-through.
   * *Exit criteria:* pinning a Posture updates atomically in one transaction; repair walk-through can be completed ephemerally without saving anything unless the visitor chooses to; the link to `/#/support` is visible on every step.
3. **Phase 3: Cross-Cultural Lens & Suite Interoperability.** Everyday Bridges reflections (`bridges.json`, written as echoes rather than equivalences and reviewed under `docs/CONTENT.md`) and *Tsugite* fragment export (`TSUGITE_CONTRACT.md`).
   * *Exit criteria:* *Tsugite*'s `shikiiBridge.js`, `docs/SHIKII_BRIDGE.md`, and `tests/shikii-bridge.test.js` ship first; `tests/fixtures/shikii-for-tsugite.json` is byte-identical in both repositories; `tsugite-contract.test.js` passes here; exported Field Notes import cleanly into *Tsugite* as scraps with `kind: "shikii"` and `source.type: "shikii"`.

---

## 8. Revision History

| Version | Changes |
|---|---|
| 1.0 | Initial architecture and phased plan. |
| 1.1 | **Lock storage:** `shikii:notesLock` now holds a salted PBKDF2 hash rather than `"on"/"off"`; new §3.6 and `services/lock.js`, following *Tsumugi*'s lock, stated plainly as a privacy screen rather than encryption. **Card framing:** optional `whereOften` field and rule 2 reworded to "name settings, never peoples," so place-rooted customs are framed honestly instead of presented as universal. **Content stewardship:** new §4.4 and `docs/CONTENT.md` (language review, small reviewed starting deck); permanent card IDs with `retiredIds` and a `threshold-ids.json` record checked by `data.test.js`. **Repair safety:** quiet `/#/support` link on every step of the walk-through. **Bridges:** framed as echoes, not equivalences. **Field Notes:** kept deliberately structured. **Suite scope:** the quintet is declared complete; sibling follow-up PRs moved to a separate milestone that does not block Phase 1. **Wording:** Service Worker scope clarified as `/shikii/`, never the origin root. **Name:** the idiom *敷居が高い* added to §1.1. |
