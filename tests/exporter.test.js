// Backups and the Markdown copy (design §3.5).
import 'fake-indexeddb/auto'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { addNote, addPosture, closeDb, deleteDatabase, importNotes, importPostures, listNotes, listPostures } from '../src/services/storage.js'
import { APP, BackupError, backupFileName, markdownFileName, migrateBackup, parseBackup, toBackupJson, toMarkdown } from '../src/services/exporter.js'

beforeEach(async () => {
  await deleteDatabase()
})
afterEach(async () => {
  await closeDb()
})

const LABELS = {
  title: 'Shikii · my field notes',
  exported: 'Saved on',
  card: 'Card',
  context: 'What happened',
  takeaway: 'What you take with you',
  kinds: { observation: 'Something noticed', grace: 'After a misstep', phrase: 'Words to keep' },
}

describe('JSON backup', () => {
  it('round-trips notes and postures into a fresh database', async () => {
    await addNote({ kind: 'grace', context: 'I spoke over someone.', takeaway: 'Pause, then hand it back.', thresholdId: 'th-spoke-over-someone' }, 10)
    await addPosture({ text: 'Listen first.', pinned: true }, 20)
    const json = toBackupJson({ notes: await listNotes(), postures: await listPostures() }, 99)
    const data = JSON.parse(json)
    expect(data).toMatchObject({ app: APP, schemaVersion: 1, exportedAt: 99 })

    await deleteDatabase()
    const backup = parseBackup(json)
    expect(await importNotes(backup.notes)).toEqual({ added: 1, skipped: 0, invalid: 0 })
    expect(await importPostures(backup.postures)).toEqual({ added: 1, skipped: 0, invalid: 0 })
    expect(await listNotes()).toEqual(data.notes)
    expect(await listPostures()).toEqual(data.postures)
    // A second import adds nothing and overwrites nothing.
    expect(await importNotes(backup.notes)).toEqual({ added: 0, skipped: 1, invalid: 0 })
  })

  it.each([
    ['not json', 'notJson'],
    [JSON.stringify({ app: 'tsumugi', schemaVersion: 1, threads: [] }), 'notShikii'],
    [JSON.stringify({ app: 'shikii', kind: 'tsugite-fragments', schemaVersion: 1, fragments: [] }), 'fragments'],
    [JSON.stringify({ app: 'shikii', schemaVersion: 2, notes: [] }), 'newer'],
    [JSON.stringify({ app: 'shikii', schemaVersion: 0, notes: [] }), 'unknownVersion'],
    [JSON.stringify({ app: 'shikii', schemaVersion: 1 }), 'notShikii'],
  ])('refuses %s cleanly', (text, reason) => {
    expect(() => parseBackup(text)).toThrow(BackupError)
    try {
      parseBackup(text)
    } catch (e) {
      expect(e.reason).toBe(reason)
    }
  })

  it('accepts a backup without postures', () => {
    expect(parseBackup(JSON.stringify({ app: 'shikii', schemaVersion: 1, notes: [] }))).toEqual({ notes: [], postures: [] })
  })

  it('migrates older backups forward one version at a time', () => {
    const steps = { 1: (b) => ({ ...b, added: true }) }
    expect(migrateBackup({ schemaVersion: 1, notes: [] }, 2, steps)).toEqual({ schemaVersion: 2, notes: [], added: true })
    expect(() => migrateBackup({ schemaVersion: 1, notes: [] }, 2, {})).toThrow(BackupError)
  })
})

describe('Markdown copy', () => {
  it('lists notes oldest first, with plain labels and the card’s words', () => {
    const notes = [
      { id: 'b', createdAt: Date.UTC(2026, 5, 2), kind: 'grace', thresholdId: null, context: 'Later.\nTwo lines.', takeaway: '', locale: 'en' },
      { id: 'a', createdAt: Date.UTC(2026, 5, 1), kind: 'observation', thresholdId: 'th-x', context: '', takeaway: 'Earlier.', locale: 'en' },
    ]
    const md = toMarkdown(notes, { labels: LABELS, locale: 'en', now: Date.UTC(2026, 5, 3), thresholdText: (id) => (id === 'th-x' ? 'Notice the pause.' : null) })
    expect(md.startsWith('# Shikii · my field notes\n')).toBe(true)
    expect(md.indexOf('Something noticed')).toBeLessThan(md.indexOf('After a misstep'))
    expect(md).toContain('*Card: Notice the pause.*')
    expect(md).toContain('**What you take with you**\n\n> Earlier.')
    expect(md).toContain('> Later.\n> Two lines.')
    expect(md).not.toMatch(/score|streak|mistake|wrong/i)
  })

  it('names files by day', () => {
    const day = new Date(2026, 11, 17)
    expect(backupFileName(day)).toBe('shikii-backup-2026-12-17.json')
    expect(markdownFileName(day)).toBe('shikii-field-notes-2026-12-17.md')
  })
})
