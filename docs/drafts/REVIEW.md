# Draft Threshold Cards: Review Sheet

The cards in [`thresholds.draft.json`](./thresholds.draft.json) are the **first draft of the Phase 1 starting deck**: 25 cards, five per situation. They follow [`CONTENT.md`](../CONTENT.md) and pass its automated checks (shape, all three languages, length caps, ID format, avoided words, and no named peoples).

**None of them has been reviewed yet.** The Japanese and Indonesian text was written alongside the English, by someone who isn't a native speaker of either. Treat both as careful drafts that need re-voicing, not as finished copy. Under `CONTENT.md` §7, a card moves into `public/data/thresholds.json` only after a fluent reader of `ja` and a fluent reader of `id` have gone through the checklist below.

When a card passes, move it to `public/data/thresholds.json`, add its ID to `tests/fixtures/threshold-ids.json`, and mark it ✅ here. When every card has moved, delete this folder.

---

## Reviewer checklist (from `CONTENT.md` §7)

For each card, in your language:

1. **Natural:** does it read like something a thoughtful person would write, not a translation?
2. **Warm:** does *Why It Matters* give a human reason, not a rule?
3. **Fair:** would a host from this setting recognize it kindly? Does the "replace the setting with a nationality" test pass?
4. **Light:** can anyone do the gentle move without money, props, special ability, or fluency?
5. **Kind about mistakes:** would someone who has already made this misstep feel reassured?
6. **Accurate enough:** is it true of many settings it names, and qualified where not universal?
7. **Short:** is it within the length aims?

---

## Status

| # | ID | Situation | `whereOften` | `ja` | `id` | Setting |
|---|---|---|---|---|---|---|
| 1 | `th-shoes-at-the-step` | arrival | yes | ☐ | ☐ | ☐ |
| 2 | `th-greeting-who-welcomes` | arrival | yes | ☐ | ☐ | ☐ |
| 3 | `th-waiting-to-be-seated` | arrival | yes | ☐ | ☐ | ☐ |
| 4 | `th-room-volume` | arrival | — | ☐ | ☐ | n/a |
| 5 | `th-what-the-time-means` | arrival | — | ☐ | ☐ | n/a |
| 6 | `th-unspoken-pause` | conversation | — | ☐ | ☐ | n/a |
| 7 | `th-soft-no` | conversation | yes | ☐ | ☐ | ☐ |
| 8 | `th-heard-before-helped` | conversation | — | ☐ | ☐ | n/a |
| 9 | `th-what-to-call-someone` | conversation | — | ☐ | ☐ | n/a |
| 10 | `th-small-sounds-of-listening` | conversation | — | ☐ | ☐ | n/a |
| 11 | `th-receiving-with-both-hands` | hospitality | yes | ☐ | ☐ | ☐ |
| 12 | `th-a-second-offer` | hospitality | yes | ☐ | ☐ | ☐ |
| 13 | `th-offering-a-hand` | hospitality | — | ☐ | ☐ | n/a |
| 14 | `th-a-small-thing-to-share` | hospitality | yes | ☐ | ☐ | ☐ |
| 15 | `th-thanks-for-the-other-day` | hospitality | yes | ☐ | ☐ | ☐ |
| 16 | `th-quiet-carriage` | shared-space | yes | ☐ | ☐ | ☐ |
| 17 | `th-sorting-what-we-throw-away` | shared-space | yes | ☐ | ☐ | ☐ |
| 18 | `th-half-a-step-aside` | shared-space | — | ☐ | ☐ | n/a |
| 19 | `th-greeting-in-passing` | shared-space | — | ☐ | ☐ | n/a |
| 20 | `th-offering-a-seat` | shared-space | — | ☐ | ☐ | n/a |
| 21 | `th-spoke-over-someone` | repair | — | ☐ | ☐ | n/a |
| 22 | `th-one-plain-apology` | repair | — | ☐ | ☐ | n/a |
| 23 | `th-a-gentle-correction` | repair | — | ☐ | ☐ | n/a |
| 24 | `th-letting-it-rest` | repair | — | ☐ | ☐ | n/a |
| 25 | `th-a-word-that-came-out-wrong` | repair | — | ☐ | ☐ | n/a |

"Setting" means a reader who knows one of the settings in `whereOften` from the inside (`CONTENT.md` §7). It is n/a for cards without `whereOften`.

---

## Questions for reviewers

These are the places the author was least sure of. Please look at them first.

### For the `ja` reader

* **Overall register.** Every `notice` ends in 〜に気づいてみましょう. It keeps the deck consistent, but 25 times may feel repetitive or a little like a workbook. Would some variety (〜に目を向けてみてください, 〜を感じてみましょう) read better?
* **`th-shoes-at-the-step`:** for a Japanese reader, does this read as a gentle reminder rather than an explanation of their own homes (`CONTENT.md` §6)? Should `ja` say 玄関 more directly?
* **`th-a-second-offer`:** is 「いえ、けっこうです」 natural as the first refusal, or does it sound too firm? Is 迎え手 a natural word for "host" here, or would もてなす側 be better?
* **`th-soft-no`:** does 和をとても大切にする in `whereOften` lean toward a cultural stereotype about Japan, even though it names settings? Would a plainer phrase be fairer?
* **`th-what-to-call-someone`:** 「何とお呼びすればいいですか」 is polite. Is it too formal for the friendly settings the card also covers?
* **`th-greeting-in-passing`:** 「あなたのことも見ています」 is meant warmly. Could it read as slightly watchful or uneasy in Japanese?
* **`th-letting-it-rest`:** is 「さっきは失礼に見えていなかったらいいのですが」 natural, or would something like 「さっきは失礼しました」 be what people actually say?

### For the `id` reader

* **Overall register.** The cards use *kamu* and *aku*, as the sibling apps do. Does *aku* sit well in the quoted phrases a visitor would say to someone older or a host (for example `th-what-the-time-means`: "Boleh aku datang sekitar jam tujuh?")? Would *saya* be kinder inside those quotations while the card itself stays with *kamu*?
* **`th-what-to-call-someone`:** "Kak", "Mas", "Bu Guru" are good everyday examples but lean Javanese and urban. Is that fine, or would a broader set read better across regions?
* **`th-soft-no`:** is "nanti aku usahakan" the right example of a gentle non-answer? Is there a more recognizable everyday phrase?
* **`th-a-second-offer`:** "tidak usah, terima kasih" as the first refusal. Natural, or too blunt?
* **`th-receiving-with-both-hands`:** the gentle move mentions touching your free hand to your other arm, a common form in Indonesia. Is the wording clear? Should it also mention the right hand?
* **`th-sorting-what-we-throw-away`:** sorting rules differ a lot by city. Does this card feel relevant to Indonesian readers, or mostly to people living in Japan?

### For everyone

* **`th-what-the-time-means`** has no `whereOften` on purpose: naming places here could easily become a stereotype about punctuality. Does it still feel honest without it?
* **`th-offering-a-seat`** lists who might need a seat, including "pregnant" and "unwell". Is that helpful, or does it invite guessing about strangers' bodies? Would "anyone who looks like they need it more" be kinder?
* **Balance.** Five cards per situation. `repair` ties for smallest. `CONTENT.md` §5 says it should never be the smallest, so consider adding one more `repair` card before release.
