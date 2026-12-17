// Field Notes and Personal Postures in the "shikii" IndexedDB database
// (design §3). Nothing here ever leaves the device.
//
// Engawa ("engawa"), Tsugite ("tsugite"), Ishizue ("ishizue") and Tsumugi
// ("tsumugi") share this origin's IndexedDB: this module opens, upgrades and
// deletes only DB_NAME (design §2.2).
//
// Version 1 creates both stores, `notes` (§3.1) and `postures` (§3.2), so
// Phase 2 needs no migration.
import { openDB, deleteDB } from 'idb'
import { LOCALES, cleanKind, cleanTexts, normalizeNote } from './notes.js'

export const DB_NAME = 'shikii'
export const DB_VERSION = 1
/** Version of every record and backup (design §3.5). */
export const SCHEMA_VERSION = 1
export const MAX_POSTURE_LENGTH = 280
const NOTES = 'notes'
const POSTURES = 'postures'

let dbPromise = null

function db() {
  dbPromise ??= openDB(DB_NAME, DB_VERSION, {
    upgrade(database, oldVersion) {
      if (oldVersion < 1) {
        database.createObjectStore(NOTES, { keyPath: 'id' }).createIndex('createdAt', 'createdAt')
        database.createObjectStore(POSTURES, { keyPath: 'id' }).createIndex('createdAt', 'createdAt')
      }
    },
    blocking() {
      // Another tab is upgrading or deleting the database: step aside.
      closeDb()
    },
  })
  return dbPromise
}

export async function closeDb() {
  const pending = dbPromise
  dbPromise = null
  if (pending) (await pending.catch(() => null))?.close()
}

/** Delete Shikii's database, and only it. */
export async function deleteDatabase() {
  await closeDb()
  await deleteDB(DB_NAME)
}

/** Add records from a backup, skipping ids that already exist (design §3.5). */
async function importInto(storeName, records, normalize) {
  const tx = (await db()).transaction(storeName, 'readwrite')
  const ids = new Set(await tx.store.getAllKeys())
  const result = { added: 0, skipped: 0, invalid: 0 }
  for (const raw of Array.isArray(records) ? records : []) {
    const item = normalize(raw)
    if (!item) result.invalid++
    else if (ids.has(item.id)) result.skipped++
    else {
      ids.add(item.id)
      await tx.store.put(item)
      result.added++
    }
  }
  await tx.done
  return result
}

// --- Field Notes (design §3.1) ---------------------------------------------

/** All notes, newest first. */
export async function listNotes() {
  const all = await (await db()).getAllFromIndex(NOTES, 'createdAt')
  return all.reverse()
}

export async function getNote(id) {
  return (await (await db()).get(NOTES, id)) ?? null
}

export async function addNote({ thresholdId = null, kind = 'observation', locale = 'en', ...fields }, now = Date.now()) {
  const texts = cleanTexts(fields)
  const note = normalizeNote({ id: globalThis.crypto.randomUUID(), createdAt: now, thresholdId, kind, locale, ...texts }, SCHEMA_VERSION)
  await (await db()).put(NOTES, note)
  return note
}

/** Replace a note's kind and texts. Its card link and creation date stay. */
export async function updateNote(id, { kind, ...fields }, now = Date.now()) {
  const texts = cleanTexts(fields)
  const tx = (await db()).transaction(NOTES, 'readwrite')
  const note = await tx.store.get(id)
  if (!note) throw new Error('No such note')
  const updated = { ...note, ...texts, kind: kind === undefined ? note.kind : cleanKind(kind), updatedAt: now }
  await tx.store.put(updated)
  await tx.done
  return updated
}

export async function removeNote(id) {
  await (await db()).delete(NOTES, id)
}

export function importNotes(records) {
  return importInto(NOTES, records, (raw) => normalizeNote(raw, SCHEMA_VERSION))
}

/** Delete every note (when a forgotten passcode is reset, design §3.6). Postures stay. */
export async function clearNotes() {
  await (await db()).clear(NOTES)
}

// --- Personal Postures (design §3.2) ---------------------------------------
// The Postures manager arrives in Phase 2 (§4.2); the store and its rules are
// here from the start, so a pinned posture from a backup shows on the
// Threshold, and Phase 2 needs no migration.

export class PostureTextError extends Error {
  constructor(reason) {
    super(`Posture is ${reason}`)
    this.name = 'PostureTextError'
    this.reason = reason // 'empty' | 'tooLong'
  }
}

function cleanPostureText(text) {
  const value = typeof text === 'string' ? text.trim() : ''
  if (value === '') throw new PostureTextError('empty')
  if (value.length > MAX_POSTURE_LENGTH) throw new PostureTextError('tooLong')
  return value
}

/** Validate and normalize a posture record; returns null when it is not usable. */
export function normalizePosture(raw) {
  if (raw == null || typeof raw !== 'object') return null
  const { id, createdAt, updatedAt, text } = raw
  if (typeof id !== 'string' || id.length === 0 || id.length > 100) return null
  if (typeof text !== 'string' || text.trim() === '' || text.trim().length > MAX_POSTURE_LENGTH) return null
  if (!Number.isFinite(createdAt) || createdAt < 0) return null
  if (updatedAt != null && !Number.isFinite(updatedAt)) return null
  return {
    schemaVersion: SCHEMA_VERSION,
    id,
    createdAt,
    updatedAt: updatedAt ?? createdAt,
    text: text.trim(),
    pinned: raw.pinned === true,
    locale: LOCALES.includes(raw.locale) ? raw.locale : 'en',
  }
}

/** All postures, newest first. */
export async function listPostures() {
  const all = await (await db()).getAllFromIndex(POSTURES, 'createdAt')
  return all.reverse()
}

/** The pinned posture, or null. */
export async function getPinnedPosture() {
  return (await listPostures()).find((p) => p.pinned) ?? null
}

/** Unpin every posture except `keepId`, inside the caller's transaction. */
async function unpinOthers(store, keepId) {
  for (const item of await store.getAll()) {
    if (item.pinned && item.id !== keepId) await store.put({ ...item, pinned: false })
  }
}

/**
 * Write a new posture. When `pinned`, the previous pin is released in the
 * same transaction, so at most one is ever pinned (design §3.2).
 */
export async function addPosture({ text, pinned = false, locale = 'en' }, now = Date.now()) {
  const item = normalizePosture({ id: globalThis.crypto.randomUUID(), createdAt: now, text: cleanPostureText(text), pinned: pinned === true, locale })
  const tx = (await db()).transaction(POSTURES, 'readwrite')
  if (item.pinned) await unpinOthers(tx.store, item.id)
  await tx.store.put(item)
  await tx.done
  return item
}

/** Replace a posture's words. Its pin and creation date stay. */
export async function updatePosture(id, text, now = Date.now()) {
  const value = cleanPostureText(text)
  const tx = (await db()).transaction(POSTURES, 'readwrite')
  const item = await tx.store.get(id)
  if (!item) throw new Error('No such posture')
  const updated = { ...item, text: value, updatedAt: now }
  await tx.store.put(updated)
  await tx.done
  return updated
}

/**
 * Pin one posture and unpin the one before it, in one IndexedDB transaction
 * (design §3.2): either both changes happen or neither does.
 */
export async function pinPosture(id) {
  const tx = (await db()).transaction(POSTURES, 'readwrite')
  const item = await tx.store.get(id)
  if (!item) {
    tx.abort()
    await tx.done.catch(() => {})
    throw new Error('No such posture')
  }
  await unpinOthers(tx.store, id)
  if (!item.pinned) await tx.store.put({ ...item, pinned: true })
  await tx.done
}

/** Leave no posture pinned. */
export async function unpinPosture() {
  const tx = (await db()).transaction(POSTURES, 'readwrite')
  await unpinOthers(tx.store, null)
  await tx.done
}

export async function removePosture(id) {
  await (await db()).delete(POSTURES, id)
}

/**
 * Add postures from a backup, skipping existing ids. An imported pin is kept
 * only when nothing is pinned yet, so at most one stays pinned (§3.2).
 */
export async function importPostures(records) {
  const tx = (await db()).transaction(POSTURES, 'readwrite')
  const existing = await tx.store.getAll()
  const ids = new Set(existing.map((p) => p.id))
  let pinned = existing.some((p) => p.pinned)
  const result = { added: 0, skipped: 0, invalid: 0 }
  for (const raw of Array.isArray(records) ? records : []) {
    const item = normalizePosture(raw)
    if (!item) {
      result.invalid++
      continue
    }
    if (ids.has(item.id)) {
      result.skipped++
      continue
    }
    if (item.pinned) {
      if (pinned) item.pinned = false
      else pinned = true
    }
    ids.add(item.id)
    await tx.store.put(item)
    result.added++
  }
  await tx.done
  return result
}
