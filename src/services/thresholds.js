// The curated Threshold cards (design §3.3, §4.1): What to Notice, Why It
// Matters, A Gentle Move, and sometimes where the moment is often met. They
// come from public/data/thresholds.json, which holds only reviewed cards
// (docs/CONTENT.md §7).
import { loadData, localized } from './data.js'
import { SITUATIONS } from './settings.js'

export { SITUATIONS }
export const CARD_FIELDS = ['notice', 'whyItMatters', 'gentleMove']

/** { thresholds, retiredIds } from thresholds.json. */
export async function loadThresholds(fetcher) {
  const data = await loadData('thresholds.json', fetcher)
  return {
    thresholds: Array.isArray(data?.thresholds) ? data.thresholds : [],
    retiredIds: Array.isArray(data?.retiredIds) ? data.retiredIds : [],
  }
}

/** Cards of one situation, or all of them for 'all'. */
export function filterBySituation(thresholds, situation = 'all') {
  if (situation === 'all') return thresholds
  return thresholds.filter((card) => card.situation === situation)
}

/** One field of a card in the visitor's language, as { text, lang }; null when the card has none. */
export function cardText(card, field, locale) {
  if (card?.[field] == null) return null
  return localized(card[field], locale)
}

/** The visitor's local date, as YYYY-MM-DD. */
export function localDay(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** A small, stable hash of a string (FNV-1a). */
function hash(text) {
  let h = 2166136261
  for (const c of text) h = Math.imul(h ^ c.codePointAt(0), 16777619)
  return h >>> 0
}

/**
 * The card on the Threshold: the same one all day for the same situation, so
 * the home screen is calm to come back to. `turn` steps through the others
 * when the visitor draws another card. Nothing about this is stored.
 */
export function pickThreshold(thresholds, { day = localDay(), situation = 'all', turn = 0 } = {}) {
  const deck = filterBySituation(thresholds, situation)
  if (!deck.length) return null
  const start = hash(`${day}|${situation}`) % deck.length
  return deck[(start + turn) % deck.length]
}

/** A card by id, or null: also when it has been retired, so old notes fall back to freeform (CONTENT.md §9). */
export function findThreshold(thresholds, id) {
  return thresholds.find((card) => card.id === id) ?? null
}
