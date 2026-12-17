// The cards and the support list (design §2.3, §3.3; docs/CONTENT.md).
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { CARD_MAX, checkIdRecord, validateSupport, validateThresholds } from '../scripts/validate-data.js'

const read = (path) => JSON.parse(readFileSync(path, 'utf8'))
const SHIPPED = read('public/data/thresholds.json')
const DRAFTS = read('docs/drafts/thresholds.draft.json')
const RECORD = read('tests/fixtures/threshold-ids.json')

const card = (overrides = {}) => ({
  id: 'th-a-quiet-moment',
  situation: 'arrival',
  whereOften: null,
  notice: { en: 'Notice the room.', ja: '部屋に気づいてみましょう。', id: 'Perhatikan ruangan.' },
  whyItMatters: { en: 'It is kind.', ja: 'やさしさです。', id: 'Itu baik.' },
  gentleMove: { en: 'Pause a moment.', ja: '少し待ってみてください。', id: 'Berhenti sejenak.' },
  ...overrides,
})
const deck = (...thresholds) => ({ schemaVersion: 1, thresholds, retiredIds: [] })
const errorsOf = (data, options) => validateThresholds(data, options).errors

describe('thresholds.json', () => {
  it('is valid, and every shipped card is recorded (CONTENT.md §8)', () => {
    expect(validateThresholds(SHIPPED).errors).toEqual([])
    expect(checkIdRecord(SHIPPED, RECORD)).toEqual([])
  })

  it('holds only reviewed cards: none of the drafts until they pass review (CONTENT.md §7)', () => {
    // When a draft passes review it moves here and leaves the draft file.
    const shipped = new Set(SHIPPED.thresholds.map((c) => c.id))
    for (const draft of DRAFTS.thresholds) expect(shipped.has(draft.id), draft.id).toBe(false)
  })
})

describe('the draft cards', () => {
  it('already follow every rule a shipped card must', () => {
    expect(validateThresholds(DRAFTS, { file: 'drafts' }).errors).toEqual([])
  })

  it('cover every situation, and repair is never the smallest (CONTENT.md §5)', () => {
    const counts = {}
    for (const c of DRAFTS.thresholds) counts[c.situation] = (counts[c.situation] ?? 0) + 1
    expect(Object.keys(counts).sort()).toEqual(['arrival', 'conversation', 'hospitality', 'repair', 'shared-space'])
    expect(counts.repair).toBe(Math.max(...Object.values(counts)))
  })
})

describe('the card rules', () => {
  it('accepts a well-formed card', () => {
    expect(errorsOf(deck(card()))).toEqual([])
  })

  it('needs all three languages in every part', () => {
    expect(errorsOf(deck(card({ gentleMove: { en: 'Pause.', ja: '待つ。' } })))).toEqual([expect.stringContaining('gentleMove.id is required')])
  })

  it('caps each part', () => {
    const long = 'x'.repeat(CARD_MAX.notice + 1)
    expect(errorsOf(deck(card({ notice: { en: long, ja: 'あ', id: 'a' } })))).toEqual([expect.stringContaining('longer than 300')])
  })

  it('invites instead of instructing (CONTENT.md §2)', () => {
    expect(errorsOf(deck(card({ gentleMove: { en: 'You must bow.', ja: '待つ。', id: 'a' } }))).join()).toMatch(/"must" sounds like a rule/)
    expect(errorsOf(deck(card({ gentleMove: { en: 'Pause.', ja: 'お辞儀をするべきです。', id: 'a' } }))).join()).toMatch(/"べき"/)
    expect(errorsOf(deck(card({ gentleMove: { en: 'Pause.', ja: '待つ。', id: 'Kamu harus menunduk.' } }))).join()).toMatch(/"harus"/)
    expect(errorsOf(deck(card({ gentleMove: { en: "Don't rush.", ja: '待つ。', id: 'a' } }))).join()).toMatch(/sounds like a rule/)
  })

  it('names settings, never peoples (CONTENT.md §3, rule 2)', () => {
    const errors = errorsOf(deck(card({ whyItMatters: { en: 'Japanese people like quiet.', ja: 'a', id: 'a' } })))
    expect(errors.join()).toMatch(/names a people/)
    expect(errorsOf(deck(card({ whereOften: { en: 'Among Indonesians', ja: 'a', id: 'a' } }))).join()).toMatch(/names a people/)
    expect(errorsOf(deck(card({ whyItMatters: { en: 'a', ja: 'a', id: 'Orang Jepang suka sepi.' } }))).join()).toMatch(/names a people/)
  })

  it('asks for no money (CONTENT.md §3, rule 3)', () => {
    expect(errorsOf(deck(card({ gentleMove: { en: 'Buy a small gift.', ja: 'a', id: 'a' } }))).join()).toMatch(/spending/)
  })

  it('keeps ids well-formed, unique and never reused once retired (CONTENT.md §8)', () => {
    expect(errorsOf(deck(card({ id: 'th-Japanese_Genkan' }))).join()).toMatch(/id must be/)
    expect(errorsOf(deck(card(), card())).join()).toMatch(/duplicate id/)
    expect(errorsOf({ ...deck(card()), retiredIds: ['th-a-quiet-moment'] }).join()).toMatch(/also in retiredIds/)
  })

  it('needs whereOften, as null when the moment is broadly human', () => {
    const { whereOften, ...withoutIt } = card()
    expect(whereOften).toBeNull()
    expect(errorsOf(deck(withoutIt)).join()).toMatch(/whereOften is required/)
  })

  it('allows an empty deck while cards wait for review, but not for release', () => {
    expect(validateThresholds(deck())).toEqual({ errors: [], warnings: [expect.stringContaining('no reviewed cards yet')] })
    expect(errorsOf(deck(), { release: true })).toEqual([expect.stringContaining('before release')])
  })
})

describe('the record of shipped ids (CONTENT.md §8, §9)', () => {
  it('notices a shipped card that disappeared instead of being retired', () => {
    expect(checkIdRecord(deck(), ['th-gone'])).toEqual([expect.stringContaining('has disappeared')])
    expect(checkIdRecord({ ...deck(), retiredIds: ['th-gone'] }, ['th-gone'])).toEqual([])
  })

  it('notices a new card missing from the record, and a retired id that never shipped', () => {
    expect(checkIdRecord(deck(card()), [])).toEqual([expect.stringContaining('is not in tests/fixtures/threshold-ids.json')])
    expect(checkIdRecord({ ...deck(), retiredIds: ['th-never'] }, [])).toEqual([expect.stringContaining('was never shipped')])
  })
})

describe('support.json', () => {
  it('is valid (a synced copy of Engawa’s, design §2.3)', () => {
    expect(validateSupport(read('public/data/support.json')).errors).toEqual([])
  })
})
