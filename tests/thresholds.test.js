// Choosing the card on the Threshold (design §4.1).
import { readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { cardText, filterBySituation, findThreshold, loadThresholds, pickThreshold } from '../src/services/thresholds.js'

const DRAFTS = JSON.parse(readFileSync('docs/drafts/thresholds.draft.json', 'utf8')).thresholds

describe('the Threshold deck', () => {
  it('shows the same card all day for the same situation, and steps on when asked', () => {
    const first = pickThreshold(DRAFTS, { day: '2026-12-17' })
    expect(pickThreshold(DRAFTS, { day: '2026-12-17' })).toBe(first)
    const next = pickThreshold(DRAFTS, { day: '2026-12-17', turn: 1 })
    expect(next).not.toBe(first)
    expect(pickThreshold(DRAFTS, { day: '2026-12-17', turn: DRAFTS.length })).toBe(first)
  })

  it('filters by situation', () => {
    const repair = filterBySituation(DRAFTS, 'repair')
    expect(repair.length).toBeGreaterThan(0)
    expect(repair.every((c) => c.situation === 'repair')).toBe(true)
    expect(filterBySituation(DRAFTS, 'all')).toBe(DRAFTS)
    for (let turn = 0; turn < 6; turn++) expect(pickThreshold(DRAFTS, { situation: 'repair', turn }).situation).toBe('repair')
  })

  it('has nothing to show from an empty deck', () => {
    expect(pickThreshold([])).toBeNull()
    expect(pickThreshold(DRAFTS, { situation: 'nowhere' })).toBeNull()
  })

  it('reads a card in the visitor’s language, falling back to English', () => {
    const card = { notice: { en: 'Notice.', ja: '気づく。' }, whereOften: null }
    expect(cardText(card, 'notice', 'ja')).toEqual({ text: '気づく。', lang: 'ja' })
    expect(cardText(card, 'notice', 'id')).toEqual({ text: 'Notice.', lang: 'en' })
    expect(cardText(card, 'whereOften', 'en')).toBeNull()
  })

  it('finds cards by id; a retired card is not found, so its notes fall back to freeform', () => {
    expect(findThreshold(DRAFTS, DRAFTS[0].id)).toBe(DRAFTS[0])
    expect(findThreshold(DRAFTS, 'th-retired-long-ago')).toBeNull()
  })

  it('loads the deck and its retired ids, and copes with a missing list', async () => {
    const fetcher = vi.fn(async () => ({ ok: true, json: async () => ({ schemaVersion: 1, thresholds: DRAFTS, retiredIds: ['th-old'] }) }))
    expect(await loadThresholds(fetcher)).toEqual({ thresholds: DRAFTS, retiredIds: ['th-old'] })
    const empty = vi.fn(async () => ({ ok: true, json: async () => ({ schemaVersion: 1 }) }))
    expect(await loadThresholds(empty)).toEqual({ thresholds: [], retiredIds: [] })
    await expect(loadThresholds(vi.fn(async () => ({ ok: false, status: 404 })))).rejects.toThrow()
  })
})
