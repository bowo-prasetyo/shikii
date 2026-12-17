// Field Notes (design §3.1): validation and normalization. Pure functions
// only, so the rules can be tested without a database.

export const MAX_FIELD_LENGTH = 2000
export const TEXT_FIELDS = ['context', 'takeaway']
/** observation: something noticed; grace: a misstep, reflected on kindly; phrase: words to keep. */
export const KINDS = ['observation', 'grace', 'phrase']
export const LOCALES = ['en', 'ja', 'id']
/** Threshold card ids (docs/CONTENT.md §8). */
export const THRESHOLD_ID = /^th-[a-z0-9]+(-[a-z0-9]+)*$/

export class NoteTextError extends Error {
  constructor(reason, field = null) {
    super(`Field note is ${reason}`)
    this.name = 'NoteTextError'
    this.reason = reason // 'empty' | 'tooLong'
    this.field = field
  }
}

const clean = (value) => (typeof value === 'string' ? value.trim() : '')

/**
 * Trim the two texts and check them: at least one must be filled in, and
 * neither may be longer than MAX_FIELD_LENGTH. Returns the cleaned texts,
 * with an empty one as ''.
 */
export function cleanTexts(fields = {}) {
  const out = {}
  for (const name of TEXT_FIELDS) {
    const value = clean(fields[name])
    if (value.length > MAX_FIELD_LENGTH) throw new NoteTextError('tooLong', name)
    out[name] = value
  }
  if (TEXT_FIELDS.every((name) => out[name] === '')) throw new NoteTextError('empty')
  return out
}

export const cleanKind = (kind) => (KINDS.includes(kind) ? kind : 'observation')

export const cleanThresholdId = (id) => (typeof id === 'string' && id.length <= 100 && THRESHOLD_ID.test(id) ? id : null)

/** Validate and normalize a note record; returns null when it is not usable. */
export function normalizeNote(raw, schemaVersion = 1) {
  if (raw == null || typeof raw !== 'object') return null
  const { id, createdAt, updatedAt } = raw
  if (typeof id !== 'string' || id.length === 0 || id.length > 100) return null
  if (!Number.isFinite(createdAt) || createdAt < 0) return null
  if (updatedAt != null && !Number.isFinite(updatedAt)) return null
  let texts
  try {
    texts = cleanTexts(raw)
  } catch {
    return null
  }
  return {
    schemaVersion,
    id,
    createdAt,
    updatedAt: updatedAt ?? createdAt,
    thresholdId: cleanThresholdId(raw.thresholdId),
    kind: cleanKind(raw.kind),
    ...texts,
    locale: LOCALES.includes(raw.locale) ? raw.locale : 'en',
  }
}
