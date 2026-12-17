// Versioned JSON backup and import, and a Markdown copy of the Field Notes
// (design §3.5). A backup holds the notes and the postures. The fragment
// file for Tsugite arrives in Phase 3 (§4.3) and is not a backup.
import { SCHEMA_VERSION } from './storage.js'

export const APP = 'shikii'

export class BackupError extends Error {
  constructor(reason) {
    super(`Backup cannot be imported: ${reason}`)
    this.name = 'BackupError'
    this.reason = reason // 'notJson' | 'notShikii' | 'fragments' | 'newer' | 'unknownVersion'
  }
}

export function toBackupJson({ notes = [], postures = [] }, now = Date.now()) {
  return JSON.stringify({ app: APP, schemaVersion: SCHEMA_VERSION, exportedAt: now, notes, postures }, null, 2)
}

// Each step turns a backup of version N into version N + 1. None yet:
// version 1 is the first, and already holds both stores (design §3).
const MIGRATIONS = {}

export function migrateBackup(data, target = SCHEMA_VERSION, migrations = MIGRATIONS) {
  let backup = data
  while (backup.schemaVersion < target) {
    const step = migrations[backup.schemaVersion]
    if (!step) throw new BackupError('unknownVersion')
    backup = { ...step(backup), schemaVersion: backup.schemaVersion + 1 }
  }
  return backup
}

/**
 * Parse a backup file and return its notes and postures at the current
 * schema version. A backup from a newer Shikii is refused rather than
 * half-imported (design §3.5).
 */
export function parseBackup(text) {
  let data
  try {
    data = JSON.parse(text)
  } catch {
    throw new BackupError('notJson')
  }
  if (data?.app !== APP) throw new BackupError('notShikii')
  // A file made for Tsugite (Phase 3) is not a backup: say so plainly.
  if (data.kind === 'tsugite-fragments') throw new BackupError('fragments')
  if (!Array.isArray(data.notes)) throw new BackupError('notShikii')
  if (data.postures != null && !Array.isArray(data.postures)) throw new BackupError('notShikii')
  if (!Number.isInteger(data.schemaVersion) || data.schemaVersion < 1) throw new BackupError('unknownVersion')
  if (data.schemaVersion > SCHEMA_VERSION) throw new BackupError('newer')
  const current = migrateBackup(data)
  return { notes: current.notes, postures: current.postures ?? [] }
}

// --- Markdown (design §3.5) --------------------------------------------------

/**
 * The Field Notes as Markdown, oldest first, plainly labelled: no judgment,
 * no counts. `labels` carries the words in the visitor's language:
 * { title, exported, card, context, takeaway, kinds: { observation, grace, phrase } }.
 * `thresholdText(id)` returns the linked card's "What to Notice", or null.
 */
export function toMarkdown(notes, { labels, locale = 'en', now = Date.now(), thresholdText = () => null }) {
  const date = (ms) => new Intl.DateTimeFormat(locale, { dateStyle: 'long' }).format(new Date(ms))
  const quote = (text) => text.split('\n').map((line) => `> ${line}`.trimEnd()).join('\n')
  const lines = [`# ${labels.title}`, '', `*${labels.exported} ${date(now)}*`, '']
  for (const note of [...notes].sort((a, b) => a.createdAt - b.createdAt)) {
    lines.push(`## ${date(note.createdAt)} · ${labels.kinds[note.kind] ?? labels.kinds.observation}`, '')
    const card = note.thresholdId ? thresholdText(note.thresholdId) : null
    if (card) lines.push(`*${labels.card}: ${card}*`, '')
    for (const field of ['context', 'takeaway']) {
      if (note[field]) lines.push(`**${labels[field]}**`, '', quote(note[field]), '')
    }
  }
  return `${lines.join('\n').trimEnd()}\n`
}

// --- Files -------------------------------------------------------------------

const day = (now) => {
  const pad = (n) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

export function backupFileName(now = new Date()) {
  return `shikii-backup-${day(now)}.json`
}

export function markdownFileName(now = new Date()) {
  return `shikii-field-notes-${day(now)}.md`
}

/** Offer a file download in the browser. */
export function downloadFile(name, content, type) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
