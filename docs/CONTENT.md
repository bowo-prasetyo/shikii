# Writing for *Shikii* (敷居): Content Guide

This guide is for anyone who writes, translates, reviews, or withdraws content in *Shikii*: the Threshold cards in `public/data/thresholds.json` and, from Phase 3, the Everyday Bridges in `public/data/bridges.json`. It puts into practice the editorial rules in [`DESIGN.md`](./DESIGN.md) §4.1 and the stewardship plan in §4.4.

The cards are most of what *Shikii* is. The code around them is small. A careless card can do more harm than a bug: it can make a visitor more anxious, or quietly teach them a stereotype. So every card is written slowly, read by more than one person, and withdrawn quickly if it turns out to be wrong.

UI strings (`src/i18n/`) follow the voice in §2 and the language registers in §6, but they are reviewed as ordinary code changes, not under the card process in §7.

---

## 1. What a Card Is For

A Threshold card helps a visitor **pause at a doorway and notice the room**. It is not a rule, a lesson, or a test. After reading it, the visitor should feel *a little less nervous and a little more curious* than before.

Every card has three parts:

| Part | Field | It answers | It is not |
|---|---|---|---|
| **What to Notice** | `notice` | What could I quietly pay attention to here? | An instruction to do or avoid something |
| **Why It Matters** | `whyItMatters` | What human warmth or care lives inside this moment? | "Because that is the custom" or "or people will think badly of you" |
| **A Gentle Move** | `gentleMove` | What is one light, optional way to respond? | A requirement, or the only correct response |

A card may also carry **`whereOften`** (§4), a soft line naming the settings where the moment is often met.

### Length

Cards are read on a phone, often while standing at a real door or on a train. Aim for:

| Field | English aim | Hard cap (all languages, checked by `data.test.js`) |
|---|---|---|
| `notice` | one sentence, about 100–140 characters | 300 characters |
| `whyItMatters` | one or two sentences, about 120–220 characters | 400 characters |
| `gentleMove` | one or two sentences, about 100–180 characters | 300 characters |
| `whereOften` | one short phrase, under 90 characters | 160 characters |

If a card needs more than this, it is usually two cards, or a card that is trying to teach too much.

---

## 2. Voice

*Shikii* speaks like a calm, observant friend who has crossed many thresholds and still remembers being nervous.

* **Warm and plain.** Everyday words, short sentences, no jargon. Japanese or Indonesian terms appear only when they help, and are explained in the same sentence.
* **Invitational, not imperative.** "You might…", "Notice…", "If it feels right…". Never "you must", "always", "never", "don't", or "make sure to".
* **Second person, gently.** Speak to the visitor as *you*; speak about others as *someone*, *the host*, *the people around you*, never as a nationality.
* **No fear as motivation.** Never "or you will offend", "this is considered very rude", or "people will judge you". Explain what the gesture gives, not what its absence costs.
* **Non-religious and non-clinical in the app.** The Wali Songo's *adab* inspires *Shikii* (see `DESIGN.md` §1.2), but cards do not give religious instruction and do not speak about mental health. A card may *describe* a setting such as a place of worship; it does not tell anyone how to practise a faith.
* **Humble about knowledge.** Prefer "often", "in many…", "some people…". Leave room for the visitor's own observation to be truer than the card.

---

## 3. The Four Editorial Rules, With Examples

These are the rules from `DESIGN.md` §4.1. Each comes with a poorer draft and a better one. The poorer drafts are written to look reasonable, because those are the ones that slip through.

### Rule 1: Explain the human warmth, never "because that's the rule"

> **Poorer:** *Why It Matters:* "In Japan it is the proper etiquette to receive a business card with both hands."
>
> **Better:** *Why It Matters:* "Receiving something with both hands slows the moment down. It says: what you are giving me has my full attention."

The better version gives the visitor a reason they can feel, and that reason carries over to other settings.

### Rule 2: Name settings, never peoples

> **Poorer:** *Notice:* "Indonesians don't like to say no directly, so listen for hints."
>
> **Better:** *Notice:* "When someone answers a request with 'I'll try' or 'maybe later', listen to the tone as well as the words."
> *whereOften:* "In many workplaces and families where harmony is guarded carefully"

The better version describes a situation and an intention. It doesn't predict what any person will do because of where they come from, and it stays true for the many people in any setting who speak plainly.

Test: **replace the setting with a nationality.** If the sentence reads naturally as "X people do…", rewrite it.

### Rule 3: Keep gestures light and accessible

> **Poorer:** *A Gentle Move:* "Bring a carefully wrapped gift from your home region when you visit, and present it with the proper phrase."
>
> **Better:** *A Gentle Move:* "If you would like to bring something, a small, easy thing to share is plenty. A warm 'thank you for having me' at the door matters more than what is in your hands."

A gentle move never needs money, special objects, physical abilities that not everyone has, or fluency in a language. If a phrase in another language is offered, it is optional, short, and translated, and the card says that a plain greeting in any language is also fine.

### Rule 4: Normalize imperfection

> **Poorer:** *Why It Matters:* "Walking into a tatami room with your slippers on is a serious mistake that hosts will remember."
>
> **Better:** *Why It Matters:* "Rooms for sitting on the floor are kept especially clean because people rest, eat, and sometimes sleep there. Most hosts gently guide a guest who doesn't know, and a quick, smiling apology is all that is needed."

A misstep is never a moral failure, and the visitor is never left alone with embarrassment. Cards in the `repair` situation exist entirely for this.

---

## 4. `whereOften`: Being Honest About Place

Many threshold moments are rooted in particular places, and pretending otherwise would be its own kind of untruth. `whereOften` lets a card say so without turning a custom into a trait of a people.

**Use it** when the moment is clearly more common in some settings than others: taking off shoes at a *genkan* or doorstep, *salim* (touching an elder's hand to one's forehead), quiet on trains, eating with the right hand.

**Leave it `null`** when the moment is broadly human: pausing before answering, thanking someone for their time, noticing that someone is tired.

When you write it:

* **Name places and settings, not peoples:** "In many homes in Japan and Indonesia", "In many quiet train carriages", "In some families and places of worship". Never "Japanese people", "Javanese culture", "Muslims".
* **Always qualify:** "many", "some", "often". No setting is uniform.
* **Prefer more than one place** where it's true. Showing that a custom is shared across settings is part of *Shikii*'s purpose.
* **Don't rank** settings or imply one is more refined, traditional, or polite than another.

---

## 5. Situations and Balance

Every card has one `situation`:

| `situation` | Covers | Example moments |
|---|---|---|
| `arrival` | entering a room, a home, a gathering, a workplace | shoes at the step, greeting the host first, waiting to be shown a seat |
| `conversation` | speaking, listening, silence, indirectness | the pause before replying, soft refusals, how questions are asked |
| `hospitality` | receiving or offering care, food, gifts, help | accepting a second serving, offering to help clear up, receiving with both hands |
| `shared-space` | transit, neighborhoods, public quiet, queues | voices on trains, rubbish sorting, sharing a bench |
| `repair` | recovering after a misunderstanding | noticing you spoke over someone, a gentle apology, letting a moment rest |

Keep the deck balanced. When adding a card, check the counts per situation and prefer the situation with the fewest cards. `repair` should never be the smallest: it is where *Shikii* is most needed.

**Phase 1 starting deck:** about four to six reviewed cards per situation (around 20–30 in total). A small deck of good cards is better than a large deck of unreviewed ones. Cards waiting for review stay out of `thresholds.json` (§7).

---

## 6. Writing in Three Languages

Every card ships in English (`en`), Japanese (`ja`), and Bahasa Indonesia (`id`). All three are required; `data.test.js` fails if any is missing or empty.

### Write in each language; don't translate into it

A card is drafted in whichever language its author writes most naturally. It is then **re-voiced** in the other two: the meaning and warmth stay, but the sentence is rebuilt so it reads like something a thoughtful person would naturally write in that language. A literal translation that sounds stiff or textbook-like is not ready, even if it is accurate.

### Registers (shared with the sibling apps)

| Language | Register | Notes |
|---|---|---|
| `en` | Warm, plain, second person | British or American spelling is fine; be consistent within a card. |
| `ja` | Polite です・ます, soft and unhurried | Address the visitor as あなた sparingly, or leave the subject implied. Avoid 〜べき, 〜なければならない, 〜してはいけない, and マナー used as a rulebook word. Prefer 〜てみる, 〜かもしれません, 〜と、…. Keep katakana loanwords to a minimum. Vary how a *Notice* ends (〜に気づいてみましょう, 〜に目を向けてみましょう, 〜に耳を澄ませてみましょう, 〜を見てみましょう) so the deck does not read like a workbook. |
| `id` | Friendly, using *kamu* (as in *Tsumugi* and the other siblings) | Avoid *harus*, *jangan*, *wajib*, and *tidak sopan*. Prefer *coba*, *mungkin*, *kalau terasa pas*. Avoid regional slang unless the card is about that setting, and explain it if used. Inside a quoted phrase the visitor might say to a host, an elder or someone they do not know well, use *saya*; keep *aku* for phrases between friends. |

### Cultural terms

* Write a term in its own script in its own language (*玄関* in `ja`; *salim* in `id`), and in romanized, italic-ready form in the others (*genkan*), always with a short explanation in the same sentence.
* Use a term only when it carries something an ordinary word cannot.
* Don't explain a term to its own speakers in a way that sounds like it is teaching them their own culture. The `ja` text for a card about *genkan* should read as a gentle reminder, not an introduction to Japanese homes.

### Fonts

Japanese text is rendered with a subsetted *Shippori Mincho*. After adding or changing `ja` text, run `scripts/subset-fonts.py`; `fonts.test.js` fails if a character is missing from the subset.

---

## 7. Review Before Shipping

No card enters `thresholds.json` (and no bridge enters `bridges.json`) until it has been read by:

1. **A fluent reader of `ja`** and **a fluent reader of `id`**, other than the person who wrote that language's text. Fluent means they write that language comfortably in daily life.
2. **Where possible, someone familiar with the setting** the card describes. If the card has a `whereOften`, ask at least one reviewer who knows one of those settings from the inside.

One person may cover more than one role. The English text is reviewed by whoever reviews the pull request.

### Reviewer checklist

Each reviewer reads the card in their language(s) and answers:

- [ ] **Natural:** Does it sound like something a thoughtful person would write in this language, rather than a translation?
- [ ] **Warm:** Does *Why It Matters* give a human reason, not a rule (rule 1)?
- [ ] **Fair:** Would a host from this setting recognize it kindly, and not feel described as a stereotype (rule 2)? Does the "replace the setting with a nationality" test pass?
- [ ] **Light:** Can anyone do the gentle move without money, props, special ability, or fluency (rule 3)?
- [ ] **Kind about mistakes:** Would a visitor who has already made this misstep feel reassured rather than ashamed (rule 4)?
- [ ] **Accurate enough:** Is it true of many settings it names, and qualified ("many", "often") where it is not universal?
- [ ] **Short:** Is it within the length aims (§1)?

### Where review notes live

Review notes go in the **pull request**, not in the data files. The pull request description lists each new or changed card by `id` and, for each language, who read it and anything they raised. Reviewers may be credited by name or handle only with their permission; otherwise "a fluent `ja` reader" is enough.

Cards still waiting for a reader stay in `docs/drafts/` (a draft file such as `thresholds.draft.json` with its review sheet), in the pull request's description, or on a draft branch. They are never in `public/data/thresholds.json` on the default branch.

### Changes to existing cards

* **Typos and small wording fixes** in one language need only a reader of that language.
* **Any change of meaning** (what to notice, why it matters, or the gentle move) goes through full review again, in all three languages, because the other two must change to match.

---

## 8. Card IDs: Permanent

Field Notes link to cards through `thresholdId`, and a visitor's notes may live on their device for years. A card's `id` is therefore **permanent**.

* **Format:** `th-` followed by a short English kebab-case description of the moment, e.g. `th-unspoken-pause`, `th-shoes-at-the-step`. Bridges use `br-`, e.g. `br-attentive-hospitality`. Lowercase ASCII letters, digits, and hyphens only.
* **Describe the moment, not a place or people:** `th-shoes-at-the-step`, not `th-japanese-genkan`.
* **Never rename an ID**, even if the card's wording changes completely. If a card's meaning changes so much that old notes linked to it would no longer make sense, withdraw it (§9) and add a new card with a new ID.
* **Never reuse an ID**, including retired ones.
* **Record every ID ever shipped** in `tests/fixtures/threshold-ids.json`. When a card is added, its ID is added there in the same pull request. That file only grows.

`data.test.js` checks that:

* every `id` in `thresholds` is unique and well-formed;
* no ID appears in both `thresholds` and `retiredIds`;
* every ID in `threshold-ids.json` is still present in either `thresholds` or `retiredIds`;
* every ID in `thresholds` appears in `threshold-ids.json`.

---

## 9. Withdrawing a Card

If a card is reported as stereotyping, inaccurate, or hurtful, **withdraw it first and discuss afterwards.** The cost of a card being absent for a while is small; the cost of it hurting someone again is not.

To withdraw a card:

1. Remove it from `thresholds` and add its `id` to `retiredIds` in the same commit.
2. Leave its entry in `tests/fixtures/threshold-ids.json`.
3. In the commit or pull request, say briefly why, without naming the person who reported it.

Visitors' existing Field Notes that point to a retired card stay intact. The app shows them as freeform notes, with no message implying the visitor did anything wrong.

A withdrawn card may return later only as a **new card with a new ID**, after full review.

---

## 10. Everyday Bridges (Phase 3)

Bridges in `bridges.json` reflect on values that echo one another across cultures, such as *omotenashi* / *kikubari*, *tepa selira*, and *salam* / *aisatsu*. Everything above applies, plus:

* **Echoes, not equivalences.** Present two values as resonances that rhyme, never as translations of each other or claims that they mean the same thing.
* **Name one difference.** Every bridge briefly notes one way the two values differ, so the visitor sees each on its own terms.
* **Tradition, not history.** Stories attached to a value are introduced as tradition ("it is often told that…"), not as historical record, as with the suite's attributions to the Wali Songo.
* **Respect each term's home.** The explanation of a Japanese term must satisfy the `ja` reviewer, and of an Indonesian or Javanese term the `id` reviewer, before the bridge ships.

---

## 11. What Does Not Belong in *Shikii*

* Lists of dos and don'ts, "top mistakes", or anything shaped like a quiz.
* Religious instruction or rulings, and comparisons of faiths.
* Health, mental-health, or legal guidance. Anything near distress points to `/#/support` instead.
* Specific prices, gift values, or tipping amounts.
* Names of real, private people, or stories that could identify someone.
* Claims about what any nationality, ethnicity, religion, or region "is like".
* Humor at the expense of anyone in the card, including the visitor.

---

## 12. Quick Checklist for Authors

Before opening a pull request with a new card:

- [ ] `notice`, `whyItMatters`, and `gentleMove` are present in `en`, `ja`, and `id`, and each was written, not translated.
- [ ] It passes the four rules (§3) and the "replace the setting with a nationality" test.
- [ ] `whereOften` is set if the moment is place-rooted, and names settings, not peoples (§4).
- [ ] It is within the length aims (§1).
- [ ] The `situation` is right, and the deck stays balanced (§5).
- [ ] The `id` follows §8, and is added to `tests/fixtures/threshold-ids.json`.
- [ ] `scripts/subset-fonts.py` has been run if `ja` text changed.
- [ ] The pull request lists who read each language (§7).
