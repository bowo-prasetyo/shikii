# Draft cards

New Threshold cards wait here, in [`thresholds.draft.json`](./thresholds.draft.json), until they pass review ([`CONTENT.md`](../CONTENT.md) §7). The file has the same shape as `public/data/thresholds.json` and follows the same rules (`npm run validate:data` checks it). To see the drafts in the app, run `npm run dev:drafts`: the development server serves them in place of the deck, and they are never built into the app.

When a card passes, move it into `public/data/thresholds.json`, add its ID to `tests/fixtures/threshold-ids.json`, and record the review notes in the pull request (`CONTENT.md` §7).

## Ideas for later cards

* **The giving hand.** In many places the right hand is the one for giving and receiving. That is not true in Japan, so it needs its own `whereOften` rather than a line in `th-receiving-with-both-hands`.
