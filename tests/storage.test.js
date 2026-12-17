// The "shikii" database (design §3): Field Notes and Personal Postures.
import 'fake-indexeddb/auto'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { openDB } from 'idb'
import {
  DB_NAME,
  DB_VERSION,
  MAX_POSTURE_LENGTH,
  PostureTextError,
  addNote,
  addPosture,
  clearNotes,
  closeDb,
  deleteDatabase,
  getNote,
  getPinnedPosture,
  importNotes,
  importPostures,
  listNotes,
  listPostures,
  pinPosture,
  removeNote,
  unpinPosture,
  updateNote,
  updatePosture,
} from '../src/services/storage.js'
import { MAX_FIELD_LENGTH, NoteTextError, normalizeNote } from '../src/services/notes.js'

beforeEach(async () => {
  await deleteDatabase()
})
afterEach(async () => {
  await closeDb()
})

describe('the database', () => {
  it('is created at version 1 with both stores, so Phase 2 needs no migration (design §3)', async () => {
    await listNotes()
    await closeDb()
    const db = await openDB(DB_NAME)
    expect(db.version).toBe(DB_VERSION)
    expect(DB_VERSION).toBe(1)
    expect([...db.objectStoreNames].sort()).toEqual(['notes', 'postures'])
    db.close()
  })
})

describe('Field Notes (design §3.1)', () => {
  it('keeps a note with its kind, card link and language, trimmed', async () => {
    const note = await addNote({ kind: 'phrase', thresholdId: 'th-unspoken-pause', context: '  A pause before answering. ', takeaway: '', locale: 'ja' }, 1000)
    expect(note).toMatchObject({
      schemaVersion: 1,
      createdAt: 1000,
      updatedAt: 1000,
      kind: 'phrase',
      thresholdId: 'th-unspoken-pause',
      context: 'A pause before answering.',
      takeaway: '',
      locale: 'ja',
    })
    expect(await getNote(note.id)).toEqual(note)
  })

  it('needs words in at least one field, and caps each at 2000 characters', async () => {
    await expect(addNote({ context: '   ', takeaway: '' })).rejects.toMatchObject({ reason: 'empty' })
    await expect(addNote({ context: 'x'.repeat(MAX_FIELD_LENGTH + 1) })).rejects.toBeInstanceOf(NoteTextError)
    expect(await addNote({ takeaway: 'x'.repeat(MAX_FIELD_LENGTH) })).toBeTruthy()
  })

  it('falls back to a plain observation with no card for unknown kinds and malformed card ids', async () => {
    const note = await addNote({ kind: 'lesson', thresholdId: 'Not A Card', context: 'Something.' })
    expect(note.kind).toBe('observation')
    expect(note.thresholdId).toBeNull()
  })

  it('lists newest first, edits words and kind but keeps the link and creation date, and deletes', async () => {
    const a = await addNote({ context: 'first', thresholdId: 'th-a' }, 1)
    await addNote({ context: 'second' }, 2)
    expect((await listNotes()).map((n) => n.context)).toEqual(['second', 'first'])
    const edited = await updateNote(a.id, { kind: 'grace', context: 'first, kinder', takeaway: 'next time' }, 5)
    expect(edited).toMatchObject({ kind: 'grace', thresholdId: 'th-a', createdAt: 1, updatedAt: 5, takeaway: 'next time' })
    await removeNote(a.id)
    expect((await listNotes()).map((n) => n.context)).toEqual(['second'])
  })

  it('imports a backup, skipping ids that exist and counting unreadable records', async () => {
    const kept = await addNote({ context: 'mine' }, 1)
    const result = await importNotes([
      { ...kept, context: 'changed?' },
      { id: 'n2', createdAt: 2, context: 'from a backup', kind: 'grace' },
      { id: 'n3', createdAt: 3, context: '' },
      'nonsense',
    ])
    expect(result).toEqual({ added: 1, skipped: 1, invalid: 2 })
    expect((await getNote(kept.id)).context).toBe('mine')
    expect((await getNote('n2')).kind).toBe('grace')
  })

  it('can delete every note and leave the postures', async () => {
    await addNote({ context: 'a note' })
    await addPosture({ text: 'Listen first.', pinned: true })
    await clearNotes()
    expect(await listNotes()).toEqual([])
    expect(await listPostures()).toHaveLength(1)
  })

  it('refuses records that cannot be notes', () => {
    expect(normalizeNote(null)).toBeNull()
    expect(normalizeNote({ id: '', createdAt: 1, context: 'x' })).toBeNull()
    expect(normalizeNote({ id: 'x', createdAt: -1, context: 'x' })).toBeNull()
    expect(normalizeNote({ id: 'x', createdAt: 1 })).toBeNull()
    expect(normalizeNote({ id: 'x', createdAt: 1, context: 'x', locale: 'fr' }).locale).toBe('en')
  })
})

describe('Personal Postures (design §3.2)', () => {
  it('keeps at most one pinned, swapping the pin in one transaction', async () => {
    const a = await addPosture({ text: 'Listen first.', pinned: true }, 1)
    const b = await addPosture({ text: 'Leave space for silence.', pinned: true }, 2)
    expect((await getPinnedPosture()).id).toBe(b.id)
    expect((await listPostures()).filter((p) => p.pinned)).toHaveLength(1)
    await pinPosture(a.id)
    expect((await getPinnedPosture()).id).toBe(a.id)
    expect((await listPostures()).filter((p) => p.pinned)).toHaveLength(1)
    await unpinPosture()
    expect(await getPinnedPosture()).toBeNull()
  })

  it('leaves the pin where it was when pinning something that is not there', async () => {
    const a = await addPosture({ text: 'Listen first.', pinned: true })
    await expect(pinPosture('missing')).rejects.toThrow()
    expect((await getPinnedPosture()).id).toBe(a.id)
  })

  it('trims, caps at 280 characters, and keeps the pin on an edit', async () => {
    await expect(addPosture({ text: '  ' })).rejects.toBeInstanceOf(PostureTextError)
    await expect(addPosture({ text: 'x'.repeat(MAX_POSTURE_LENGTH + 1) })).rejects.toMatchObject({ reason: 'tooLong' })
    const p = await addPosture({ text: ' Breathe. ', pinned: true }, 1)
    expect(p.text).toBe('Breathe.')
    const edited = await updatePosture(p.id, 'Breathe, then step.', 4)
    expect(edited).toMatchObject({ pinned: true, createdAt: 1, updatedAt: 4 })
  })

  it('imports a pinned posture only when none is pinned yet', async () => {
    await addPosture({ text: 'Mine, pinned.', pinned: true })
    const result = await importPostures([{ id: 'p2', createdAt: 2, text: 'From a backup, pinned.', pinned: true }])
    expect(result).toEqual({ added: 1, skipped: 0, invalid: 0 })
    expect((await listPostures()).filter((p) => p.pinned).map((p) => p.text)).toEqual(['Mine, pinned.'])
  })
})
