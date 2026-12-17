<script setup>
// Personal Field Notes (design §3.1, §4.1): something noticed, words to keep,
// or a misstep seen kindly; linked to a Threshold card or freeform. Newest
// first, editable, behind the optional lock (§3.6). A note linked to a card
// that has since been retired shows as freeform (docs/CONTENT.md §9).
import { computed, onMounted, reactive, ref, shallowRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from '../i18n/index.js'
import { useNotesLock } from '../composables/useNotesLock.js'
import { addNote, listNotes, removeNote, updateNote } from '../services/storage.js'
import { KINDS, MAX_FIELD_LENGTH, NoteTextError, TEXT_FIELDS } from '../services/notes.js'
import { cardText, findThreshold, loadThresholds } from '../services/thresholds.js'
import NotesLock from '../components/NotesLock.vue'
import DataPanel from '../components/DataPanel.vue'

const { t, locale } = useI18n()
const route = useRoute()
const router = useRouter()
const lock = useNotesLock()
const unlocked = computed(() => lock.state.status !== 'locked')

const notes = ref([])
const thresholds = shallowRef([])
const blank = () => ({ kind: 'observation', context: '', takeaway: '' })
const draft = reactive(blank())
const message = ref('')
const error = ref('')
const editing = ref(null) // id of the note being edited
const editDraft = reactive(blank())
const editError = ref('')
const confirming = ref(null) // id of the note waiting for delete confirmation

const linkedId = computed(() => (typeof route.query.card === 'string' ? route.query.card : null))
const linked = computed(() => (linkedId.value ? findThreshold(thresholds.value, linkedId.value) : null))
const noticeOf = (id) => {
  const card = findThreshold(thresholds.value, id)
  return card ? cardText(card, 'notice', locale.value) : null
}

const HINTS = { context: 'notes.contextHint', takeaway: 'notes.takeawayHint' }

async function refresh() {
  notes.value = unlocked.value ? await listNotes() : []
}

onMounted(async () => {
  loadThresholds()
    .then((data) => (thresholds.value = data.thresholds))
    .catch(() => {})
  await refresh()
})
watch(unlocked, refresh)

function errorText(e) {
  if (e instanceof NoteTextError) return t(`notes.errors.${e.reason}`, { max: MAX_FIELD_LENGTH })
  return String(e?.message ?? e)
}

async function save() {
  message.value = error.value = ''
  try {
    await addNote({ ...draft, thresholdId: linked.value?.id ?? null, locale: locale.value })
    Object.assign(draft, blank())
    message.value = t('notes.saved')
    if (linkedId.value) router.replace({ path: '/notes' })
    await refresh()
  } catch (e) {
    error.value = errorText(e)
  }
}

function unlink() {
  router.replace({ path: '/notes' })
}

function startEdit(note) {
  editing.value = note.id
  editError.value = ''
  Object.assign(editDraft, { kind: note.kind, context: note.context, takeaway: note.takeaway })
}

async function saveEdit(id) {
  editError.value = ''
  try {
    await updateNote(id, { ...editDraft })
    editing.value = null
    await refresh()
  } catch (e) {
    editError.value = errorText(e)
  }
}

async function confirmRemove(id) {
  await removeNote(id)
  confirming.value = null
  await refresh()
}

const dateText = (ms) => new Intl.DateTimeFormat(locale.value, { dateStyle: 'long' }).format(new Date(ms))

function showMessage(text) {
  message.value = text
}
</script>

<template>
  <div class="page stack">
    <h1>{{ t('notes.title') }}</h1>
    <p class="muted">{{ t('notes.intro') }}</p>
    <p v-if="message" class="notice small" role="status">{{ message }}</p>

    <NotesLock v-if="!unlocked" @message="showMessage" @cleared="refresh" />

    <template v-else>
      <section class="panel" aria-labelledby="new-title">
        <h2 id="new-title">{{ t('notes.newTitle') }}</h2>
        <div v-if="linked" class="linked">
          <p class="small muted">{{ t('notes.fromCard') }}</p>
          <p class="card-notice" :lang="noticeOf(linked.id).lang">{{ noticeOf(linked.id).text }}</p>
          <button type="button" class="quiet small" @click="unlink">{{ t('notes.unlink') }}</button>
        </div>
        <form class="note-form" @submit.prevent="save">
          <fieldset class="choices">
            <legend>{{ t('kinds.label') }}</legend>
            <label v-for="kind in KINDS" :key="kind" class="choice">
              <input v-model="draft.kind" type="radio" name="kind" :value="kind" />
              <span>{{ t(`kinds.${kind}`) }}</span>
            </label>
          </fieldset>
          <label v-for="name in TEXT_FIELDS" :key="name" class="field">
            <span class="field-label">{{ t(`notes.${name}`) }}</span>
            <span class="small muted">{{ t(HINTS[name]) }}</span>
            <textarea v-model="draft[name]" rows="3" :maxlength="MAX_FIELD_LENGTH"></textarea>
          </label>
          <p class="small muted">{{ t('notes.othersNote') }}</p>
          <p v-if="error" class="error small" role="alert">{{ error }}</p>
          <div><button type="submit" class="primary">{{ t('notes.save') }}</button></div>
        </form>
      </section>

      <section aria-labelledby="list-title">
        <h2 id="list-title">{{ t('notes.listTitle') }}</h2>
        <p v-if="!notes.length" class="muted">{{ t('notes.empty') }}</p>
        <ol v-else class="notes">
          <li v-for="note in notes" :key="note.id" class="note" :class="note.kind">
            <p class="meta small muted">
              <time :datetime="new Date(note.createdAt).toISOString()">{{ dateText(note.createdAt) }}</time>
              · <span class="kind">{{ t(`kinds.${note.kind}`) }}</span>
              <template v-if="note.updatedAt !== note.createdAt"> · {{ t('notes.edited', { date: dateText(note.updatedAt) }) }}</template>
            </p>
            <p v-if="note.thresholdId && noticeOf(note.thresholdId)" class="card-notice small" :lang="noticeOf(note.thresholdId).lang">
              {{ noticeOf(note.thresholdId).text }}
            </p>

            <form v-if="editing === note.id" class="note-form" @submit.prevent="saveEdit(note.id)">
              <fieldset class="choices">
                <legend>{{ t('kinds.label') }}</legend>
                <label v-for="kind in KINDS" :key="kind" class="choice">
                  <input v-model="editDraft.kind" type="radio" :name="`kind-${note.id}`" :value="kind" />
                  <span>{{ t(`kinds.${kind}`) }}</span>
                </label>
              </fieldset>
              <label v-for="name in TEXT_FIELDS" :key="name" class="field">
                <span class="field-label">{{ t(`notes.${name}`) }}</span>
                <textarea v-model="editDraft[name]" rows="3" :maxlength="MAX_FIELD_LENGTH"></textarea>
              </label>
              <p v-if="editError" class="error small" role="alert">{{ editError }}</p>
              <div class="row">
                <button type="submit" class="primary">{{ t('notes.saveEdit') }}</button>
                <button type="button" @click="editing = null">{{ t('common.cancel') }}</button>
              </div>
            </form>
            <template v-else>
              <dl class="texts">
                <template v-for="name in TEXT_FIELDS" :key="name">
                  <template v-if="note[name]">
                    <dt>{{ t(`notes.${name}`) }}</dt>
                    <dd :lang="note.locale">{{ note[name] }}</dd>
                  </template>
                </template>
              </dl>
              <div v-if="confirming === note.id" class="row" role="group" :aria-label="t('notes.removeConfirm')">
                <p class="small">{{ t('notes.removeConfirm') }}</p>
                <button type="button" class="danger" @click="confirmRemove(note.id)">{{ t('notes.removeYes') }}</button>
                <button type="button" @click="confirming = null">{{ t('common.cancel') }}</button>
              </div>
              <div v-else class="row">
                <button type="button" class="quiet" @click="startEdit(note)">{{ t('notes.edit') }}</button>
                <button type="button" class="quiet" @click="confirming = note.id">{{ t('notes.remove') }}</button>
              </div>
            </template>
          </li>
        </ol>
      </section>

      <NotesLock @message="showMessage" />
      <DataPanel @changed="refresh" @message="showMessage" />
    </template>
  </div>
</template>

<style scoped>
.linked { border-left: 3px solid var(--accent); padding-left: 1rem; margin-bottom: 1rem; }
.linked p { margin-bottom: 0.25rem; }
.card-notice { font-family: var(--font-serif); }
.note-form { display: grid; gap: 1rem; }
.field { display: grid; gap: 0.25rem; }
.field-label { font-weight: 500; }
.field textarea { min-height: 5rem; }
.notes { list-style: none; padding: 0; display: grid; gap: 1rem; }
.note {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  padding: 1rem 1.25rem;
  /* A quiet sill under every note. */
  border-bottom: 3px solid var(--accent-soft);
}
.meta { margin-bottom: 0.4rem; }
.texts { margin: 0; }
.texts dt { font-size: 0.85rem; color: var(--text-muted); }
.texts dd { margin: 0 0 0.6rem; white-space: pre-wrap; overflow-wrap: anywhere; }
.row { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem 0.75rem; }
.row p { margin: 0; }
</style>
