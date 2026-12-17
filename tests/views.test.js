// The Threshold and Field Notes, mounted (design §4.1).
import 'fake-indexeddb/auto'
import { readFileSync } from 'node:fs'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import { routes } from '../src/router.js'
import ThresholdView from '../src/views/ThresholdView.vue'
import NotesView from '../src/views/NotesView.vue'
import { locale } from '../src/i18n/index.js'
import { addNote, addPosture, closeDb, deleteDatabase, listNotes } from '../src/services/storage.js'
import { setPasscode } from '../src/services/lock.js'
import { useNotesLock } from '../src/composables/useNotesLock.js'

const SHIPPED = JSON.parse(readFileSync('public/data/thresholds.json', 'utf8'))
// The views are tested against the draft deck, as `npm run dev:drafts` serves it.
const DRAFTS = JSON.parse(readFileSync('docs/drafts/thresholds.draft.json', 'utf8'))

async function mountAt(component, path) {
  const router = createRouter({ history: createMemoryHistory(), routes })
  router.push(path)
  await router.isReady()
  const wrapper = mount(component, { global: { plugins: [router] }, attachTo: document.body })
  await settle()
  return { wrapper, router }
}

const settle = async () => {
  for (let i = 0; i < 5; i++) {
    await flushPromises()
    await new Promise((r) => setTimeout(r, 10))
  }
}

const serve = (data) => vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => structuredClone(data) })))

beforeEach(async () => {
  localStorage.clear() // test setup only
  useNotesLock().refresh()
  locale.value = 'en'
  await deleteDatabase()
  serve(DRAFTS)
})
afterEach(async () => {
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
  await closeDb()
})

describe('the Threshold', () => {
  it('shows one card in three parts, with no tick box or score', async () => {
    const { wrapper } = await mountAt(ThresholdView, '/')
    const parts = wrapper.findAll('.card .part')
    expect(parts.map((p) => p.find('h2').text())).toHaveLength(3)
    const notice = wrapper.find('.notice .words').text()
    expect(DRAFTS.thresholds.some((c) => c.notice.en === notice)).toBe(true)
    expect(wrapper.find('input[type="checkbox"]').exists()).toBe(false)
    expect(wrapper.text()).not.toMatch(/score|streak|correct/i)
  })

  it('filters by situation, remembers it, and draws another card', async () => {
    const { wrapper } = await mountAt(ThresholdView, '/')
    await wrapper.find('input[value="repair"]').trigger('change')
    await settle()
    const first = wrapper.find('.notice .words').text()
    expect(DRAFTS.thresholds.find((c) => c.notice.en === first).situation).toBe('repair')
    expect(localStorage.getItem('shikii:situation')).toBe('"repair"')
    const another = wrapper.findAll('button').find((b) => b.text() === 'Another card')
    await another.trigger('click')
    const second = wrapper.find('.notice .words').text()
    expect(second).not.toBe(first)
    expect(DRAFTS.thresholds.find((c) => c.notice.en === second).situation).toBe('repair')
  })

  it('links to Field notes with the card', async () => {
    const { wrapper } = await mountAt(ThresholdView, '/')
    const notice = wrapper.find('.notice .words').text()
    const card = DRAFTS.thresholds.find((c) => c.notice.en === notice)
    expect(wrapper.find(`a[href="/notes?card=${card.id}"]`).exists()).toBe(true)
  })

  it('shows the card in the visitor’s language', async () => {
    locale.value = 'id'
    const { wrapper } = await mountAt(ThresholdView, '/')
    const words = wrapper.find('.notice .words')
    expect(words.attributes('lang')).toBe('id')
    expect(DRAFTS.thresholds.some((c) => c.notice.id === words.text())).toBe(true)
  })

  it('shows the pinned posture above the card', async () => {
    await addPosture({ text: 'Listen before speaking.', pinned: true })
    const { wrapper } = await mountAt(ThresholdView, '/')
    expect(wrapper.find('.posture').text()).toContain('Listen before speaking.')
  })

  it('is a quiet doorway while no cards have been reviewed, still offering the notes', async () => {
    serve(SHIPPED)
    const { wrapper } = await mountAt(ThresholdView, '/')
    expect(wrapper.find('.quiet-doorway').exists()).toBe(SHIPPED.thresholds.length === 0)
    if (SHIPPED.thresholds.length === 0) {
      expect(wrapper.find('fieldset').exists()).toBe(false)
      expect(wrapper.find('a[href="/notes"]').exists()).toBe(true)
    }
  })

  it('still offers a way to write when the deck cannot load', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 500 })))
    const { wrapper } = await mountAt(ThresholdView, '/')
    expect(wrapper.find('.card').exists()).toBe(false)
    expect(wrapper.find('a[href="/notes"]').exists()).toBe(true)
  })
})

describe('Field notes', () => {
  it('writes a note linked to the card, then lists it with its kind and the card’s words', async () => {
    const card = DRAFTS.thresholds[0]
    const { wrapper, router } = await mountAt(NotesView, `/notes?card=${card.id}`)
    expect(wrapper.find('.linked').text()).toContain(card.notice.en)
    await wrapper.find('input[value="phrase"]').setValue(true)
    await wrapper.findAll('.note-form textarea')[0].setValue('Someone said “osaki ni” as they left.')
    await wrapper.find('.note-form').trigger('submit')
    await settle()
    const [note] = await listNotes()
    expect(note).toMatchObject({ kind: 'phrase', thresholdId: card.id, locale: 'en' })
    expect(router.currentRoute.value.query.card).toBeUndefined()
    const item = wrapper.find('.notes .note')
    expect(item.find('.kind').text()).toBe('Words to keep')
    expect(item.find('.card-notice').text()).toBe(card.notice.en)
  })

  it('asks for at least a few words', async () => {
    const { wrapper } = await mountAt(NotesView, '/notes')
    await wrapper.find('.note-form').trigger('submit')
    await settle()
    expect(wrapper.find('[role="alert"]').text()).toBe('Write a few words in at least one of the two.')
    expect(await listNotes()).toEqual([])
  })

  it('shows a note whose card was retired as freeform', async () => {
    await addNote({ context: 'An old note.', thresholdId: 'th-long-retired' })
    const { wrapper } = await mountAt(NotesView, '/notes')
    expect(wrapper.text()).toContain('An old note.')
    expect(wrapper.find('.card-notice').exists()).toBe(false)
  })

  it('edits and deletes, after a confirmation', async () => {
    await addNote({ context: 'First words.' }, 1)
    const { wrapper } = await mountAt(NotesView, '/notes')
    const button = (text) => wrapper.findAll('.notes button').find((b) => b.text() === text)
    await button('Edit').trigger('click')
    await wrapper.find('.notes input[value="grace"]').setValue(true)
    await wrapper.findAll('.notes textarea')[0].setValue('Kinder words.')
    await wrapper.find('.notes form').trigger('submit')
    await settle()
    expect((await listNotes())[0]).toMatchObject({ kind: 'grace', context: 'Kinder words.' })
    await button('Delete').trigger('click')
    expect(wrapper.text()).toContain('Delete this note? This cannot be undone.')
    await button('Yes, delete').trigger('click')
    await settle()
    expect(await listNotes()).toEqual([])
  })

  it('shows nothing of the notes while locked', async () => {
    await addNote({ context: 'a private note about someone' })
    await setPasscode('1234', 1000)
    useNotesLock().refresh()
    const { wrapper } = await mountAt(NotesView, '/notes')
    expect(wrapper.text()).not.toContain('a private note')
    expect(wrapper.find('.note-form').exists()).toBe(false)
    expect(wrapper.text()).not.toContain('may describe other people. Keep them')
    await wrapper.find('input[type="password"]').setValue('1234')
    await wrapper.find('form').trigger('submit')
    await settle()
    expect(wrapper.text()).toContain('a private note')
  })

  it('warns that saved files may describe other people', async () => {
    const { wrapper } = await mountAt(NotesView, '/notes')
    expect(wrapper.text()).toContain('may describe other people. Keep them somewhere private.')
  })
})
