#!/usr/bin/env node
// Validates the data in public/data and the draft cards (design §2.3, §3.3,
// docs/CONTENT.md).
//   npm run validate:data       thresholds.json, the drafts and support.json
//   npm run validate:upstream   also checks that support.json still matches
//                               Engawa's, which is the source of truth
//   npm run validate:release    also refuses to publish an empty deck: the
//                               Threshold needs at least one reviewed card
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

export const LANGUAGES = ['en', 'ja', 'id']
export const SUPPORT_MAX_AGE_DAYS = 183
export const SITUATIONS = ['arrival', 'conversation', 'hospitality', 'shared-space', 'repair']
/** Hard caps on card fields in every language (docs/CONTENT.md §1). */
export const CARD_MAX = { notice: 300, whyItMatters: 400, gentleMove: 300, whereOften: 160 }
export const CARD_FIELDS = ['id', 'situation', 'whereOften', 'notice', 'whyItMatters', 'gentleMove']
export const THRESHOLD_ID = /^th-[a-z0-9]+(-[a-z0-9]+)*$/
export const ENGAWA_SUPPORT_URL = 'https://raw.githubusercontent.com/bowo-prasetyo/engawa/main/public/data/support.json'

const isNonEmpty = (v) => typeof v === 'string' && v.trim().length > 0
const isHttpsUrl = (v) => {
  try {
    return new URL(v).protocol === 'https:'
  } catch {
    return false
  }
}
const isIsoDate = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v))

function checkIds(items, file, errors) {
  const seen = new Set()
  items.forEach((item, i) => {
    if (!isNonEmpty(item?.id) || !/^[a-z0-9-]+$/.test(item.id)) errors.push(`${file}[${i}]: id must be lowercase letters, digits and dashes`)
    else if (seen.has(item.id)) errors.push(`${file}[${i}]: duplicate id "${item.id}"`)
    else seen.add(item.id)
  })
}

// The voice rules of docs/CONTENT.md §2, §3 and §6, checked where words can
// check them. They catch the common slips; the reviewers catch the rest.
export const AVOIDED = {
  en: /\b(must|always|never|make sure|have to|you should)\b|(^|[.!?]\s+)don['’]t\b/i,
  ja: /べき|なければならない|してはいけない|マナー/,
  id: /\b(harus|jangan|wajib|tidak sopan)\b/i,
}
/** Peoples named where a setting belongs (docs/CONTENT.md §3, rule 2; §4). */
export const PEOPLES = /\b(japanese|indonesians?|javanese|sundanese|balinese|muslims?|christians?|buddhists?|westerners?|asians?|foreigners?)\b|日本人|インドネシア人|外国人|\borang (jepang|indonesia|jawa|barat)\b/i
/** Gestures that cost money (docs/CONTENT.md §3, rule 3). */
export const SPENDING = /\b(buy|pay|tip|fee|ticket|expensive)\b/i

function checkText(text, lang, where, errors) {
  const avoided = text.match(AVOIDED[lang])
  if (avoided) errors.push(`${where}: "${avoided[0].trim()}" sounds like a rule; invite instead (CONTENT.md §2)`)
  const people = text.match(PEOPLES)
  if (people) errors.push(`${where}: names a people ("${people[0]}"); name a setting instead (CONTENT.md §3, rule 2)`)
}

/**
 * thresholds.json, or a draft file shaped like it (design §3.3, docs/CONTENT.md).
 * An empty deck is allowed while cards wait for review, unless `release`.
 * A draft file (`drafts`) may be empty or cover only some situations.
 */
export function validateThresholds(data, { file = 'thresholds.json', release = false, drafts = false } = {}) {
  const errors = []
  const warnings = []
  if (!data || typeof data !== 'object' || Array.isArray(data)) return { errors: [`${file}: must be an object with schemaVersion, thresholds and retiredIds`], warnings }
  if (data.schemaVersion !== 1) errors.push(`${file}: schemaVersion must be 1`)
  const { thresholds, retiredIds } = data
  if (!Array.isArray(thresholds)) return { errors: [...errors, `${file}: thresholds must be an array`], warnings }
  if (!Array.isArray(retiredIds) || !retiredIds.every((id) => typeof id === 'string' && THRESHOLD_ID.test(id))) {
    errors.push(`${file}: retiredIds must be an array of card ids`)
  }
  checkIds(thresholds, file, errors)
  thresholds.forEach((card, i) => {
    const where = `${file}[${i}] (${card?.id})`
    if (!THRESHOLD_ID.test(card?.id ?? '')) errors.push(`${where}: id must be "th-" and lowercase words joined by dashes (CONTENT.md §8)`)
    if (Array.isArray(retiredIds) && retiredIds.includes(card?.id)) errors.push(`${where}: id is also in retiredIds; a retired id is never reused`)
    for (const key of Object.keys(card ?? {})) {
      if (!CARD_FIELDS.includes(key)) errors.push(`${where}: "${key}" is not allowed`)
    }
    if (!SITUATIONS.includes(card?.situation)) errors.push(`${where}: situation must be one of ${SITUATIONS.join(', ')}`)
    if (!('whereOften' in (card ?? {}))) errors.push(`${where}: whereOften is required (null when the moment is broadly human)`)
    for (const [field, max] of Object.entries(CARD_MAX)) {
      const value = card?.[field]
      if (field === 'whereOften' && value === null) continue
      for (const lang of LANGUAGES) {
        const text = value?.[lang]
        if (!isNonEmpty(text)) {
          errors.push(`${where}: ${field}.${lang} is required`)
          continue
        }
        if (text.length > max) errors.push(`${where}: ${field}.${lang} is longer than ${max} characters`)
        checkText(text, lang, `${where}: ${field}.${lang}`, errors)
      }
    }
    const move = card?.gentleMove?.en ?? ''
    if (SPENDING.test(move)) errors.push(`${where}: gentleMove.en mentions spending ("${move.match(SPENDING)[0]}"); gentle moves need no money (CONTENT.md §3, rule 3)`)
  })
  if (drafts) {
    // Nothing to say about an empty or partial draft file.
  } else if (thresholds.length === 0) {
    if (release) errors.push(`${file}: no reviewed cards yet; the Threshold needs at least one before release (CONTENT.md §7)`)
    else warnings.push(`${file}: no reviewed cards yet (drafts wait in docs/drafts/)`)
  } else {
    for (const situation of SITUATIONS) {
      if (!thresholds.some((c) => c?.situation === situation)) warnings.push(`${file}: no card has situation "${situation}"`)
    }
  }
  return { errors, warnings }
}

/**
 * Every id ever shipped stays in thresholds or retiredIds, and every shipped
 * card is recorded in tests/fixtures/threshold-ids.json (docs/CONTENT.md §8).
 */
export function checkIdRecord(data, record) {
  const errors = []
  if (!Array.isArray(record)) return ['threshold-ids.json: must be an array of card ids']
  const live = new Set((data?.thresholds ?? []).map((c) => c?.id))
  const retired = new Set(data?.retiredIds ?? [])
  const known = new Set(record)
  for (const id of record) {
    if (!live.has(id) && !retired.has(id)) errors.push(`card "${id}" was shipped and has disappeared; move it to retiredIds instead (CONTENT.md §9)`)
  }
  for (const id of live) {
    if (!known.has(id)) errors.push(`card "${id}" is not in tests/fixtures/threshold-ids.json; add it there in the same change`)
  }
  for (const id of retired) {
    if (!known.has(id)) errors.push(`retired id "${id}" was never shipped; it does not belong in retiredIds`)
  }
  return errors
}

export function validateSupport(entries, today = new Date()) {
  const errors = []
  const warnings = []
  if (!Array.isArray(entries)) return { errors: ['support.json: must be an array'], warnings }
  checkIds(entries, 'support.json', errors)
  entries.forEach((e, i) => {
    const where = `support.json[${i}] (${e.id})`
    if (!/^([A-Z]{2}|INTL)$/.test(e.country ?? '')) errors.push(`${where}: country must be an ISO 3166 code or INTL`)
    if (!Array.isArray(e.languages) || e.languages.length === 0) errors.push(`${where}: languages is required`)
    if (!isNonEmpty(e.name?.en)) errors.push(`${where}: name.en is required`)
    if (typeof e.verified !== 'boolean') errors.push(`${where}: verified must be true or false`)
    if (e.contact?.web != null && !isHttpsUrl(e.contact.web)) errors.push(`${where}: contact.web must be an https URL`)
    if (e.contact?.dial != null && !/^\+?\d{2,15}$/.test(e.contact.dial)) errors.push(`${where}: contact.dial must be digits only (optionally starting with +), e.g. "0120279338"`)
    const phones = e.contact?.phones ?? []
    if (!Array.isArray(phones)) errors.push(`${where}: contact.phones must be an array`)
    else phones.forEach((n, j) => {
      if (!isNonEmpty(n?.phone)) errors.push(`${where}: contact.phones[${j}].phone is required`)
      if (!/^\+?\d{2,15}$/.test(n?.dial ?? '')) errors.push(`${where}: contact.phones[${j}].dial must be digits only (optionally starting with +)`)
      if (!isNonEmpty(n?.label?.en)) errors.push(`${where}: contact.phones[${j}].label.en is required`)
      if (n?.hours != null && !isNonEmpty(n.hours?.en)) errors.push(`${where}: contact.phones[${j}].hours must be an object with at least an "en" text`)
    })
    if (e.hours != null && !isNonEmpty(e.hours?.en)) errors.push(`${where}: hours must be an object with at least an "en" text`)
    if (e.verified !== true) {
      warnings.push(`${where}: not verified yet, so it is hidden in the app`)
      return
    }
    // Verified entries are shown to people who may be in crisis: hold them to a high bar.
    if (!isNonEmpty(e.contact?.phone) && !e.contact?.phones?.length && !isNonEmpty(e.contact?.web)) errors.push(`${where}: a verified entry needs a phone number or website`)
    if (isNonEmpty(e.contact?.phone) && !isNonEmpty(e.contact?.dial)) errors.push(`${where}: a verified phone number needs contact.dial (the digits to call)`)
    if (!isHttpsUrl(e.source)) errors.push(`${where}: a verified entry needs an https source URL`)
    if (!isIsoDate(e.last_verified)) {
      errors.push(`${where}: a verified entry needs last_verified (YYYY-MM-DD)`)
    } else {
      const ageDays = (today - new Date(e.last_verified)) / 86_400_000
      if (ageDays > SUPPORT_MAX_AGE_DAYS) errors.push(`${where}: last verified ${Math.floor(ageDays)} days ago; re-check it (limit ${SUPPORT_MAX_AGE_DAYS})`)
      if (ageDays < -1) errors.push(`${where}: last_verified is in the future`)
    }
  })
  return { errors, warnings }
}

export const sha256 = (text) => createHash('sha256').update(text).digest('hex')

/** Compare our copy of support.json with Engawa's (design §2.3). */
export async function checkUpstream(local, fetcher = globalThis.fetch) {
  const response = await fetcher(ENGAWA_SUPPORT_URL)
  if (!response.ok) return [`could not fetch Engawa's support.json (${response.status})`]
  const upstream = await response.text()
  if (sha256(upstream) === sha256(local)) return []
  return ["public/data/support.json differs from Engawa's, which is the source of truth. Run `npm run sync:support` and commit the result."]
}

async function main() {
  const root = join(dirname(fileURLToPath(import.meta.url)), '..')
  const raw = (path) => readFileSync(join(root, path), 'utf8')
  const release = process.argv.includes('--release')
  const errors = []
  const warnings = []
  const collect = (result) => {
    errors.push(...result.errors)
    warnings.push(...result.warnings)
  }
  const thresholds = JSON.parse(raw('public/data/thresholds.json'))
  collect(validateThresholds(thresholds, { release }))
  errors.push(...checkIdRecord(thresholds, JSON.parse(raw('tests/fixtures/threshold-ids.json'))))
  // Drafts follow the same rules, so authors hear about slips before review.
  collect(validateThresholds(JSON.parse(raw('docs/drafts/thresholds.draft.json')), { file: 'docs/drafts/thresholds.draft.json', drafts: true }))
  collect(validateSupport(JSON.parse(raw('public/data/support.json'))))
  if (process.argv.includes('--check-upstream')) errors.push(...(await checkUpstream(raw('public/data/support.json'))))
  for (const w of warnings) console.warn(`warning: ${w}`)
  if (errors.length) {
    for (const e of errors) console.error(`error: ${e}`)
    process.exit(1)
  }
  console.log('Data files are valid.')
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main()
