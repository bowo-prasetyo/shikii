// Shikii, Engawa, Tsugite, Ishizue and Tsumugi share an origin, and with it
// IndexedDB, localStorage and Cache Storage. Clearing Shikii must leave all
// four neighbors' data intact (design §2.2).
import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { openDB } from 'idb'
import { addNote, addPosture, closeDb, listNotes, listPostures } from '../src/services/storage.js'
import { writePreference } from '../src/services/settings.js'
import { setPasscode } from '../src/services/lock.js'
import { clearAllShikiiData, isClearableCache } from '../src/services/clear.js'

function fakeCaches(names) {
  const set = new Set(names)
  return {
    keys: async () => [...set],
    delete: async (name) => set.delete(name),
    names: () => [...set].sort(),
  }
}

const ENGAWA_ENTRY = { id: 'e1', createdAt: 1, updatedAt: 1, text: 'An Engawa journal entry' }
const TSUGITE_FRAGMENT = { schemaVersion: 1, id: 'f1', createdAt: 1, updatedAt: 1, kind: 'scrap', text: 'A Tsugite scrap' }
const ISHIZUE_STONE = { schemaVersion: 1, id: 's1', createdAt: 1, updatedAt: 1, text: 'An Ishizue stone', pinned: true, locale: 'en' }
const TSUMUGI_THREAD = { schemaVersion: 2, id: 't1', createdAt: 1, updatedAt: 1, waymarkId: null, inwardNote: 'A Tsumugi thread', outwardStep: '', reflection: '', locale: 'en' }
const TSUMUGI_COMPASS = { schemaVersion: 2, id: 'c1', createdAt: 1, updatedAt: 1, text: 'A Tsumugi direction', pinned: true, locale: 'en' }

async function seedNeighbors() {
  const engawa = await openDB('engawa', 2, {
    upgrade(database) {
      database.createObjectStore('entries', { keyPath: 'id' })
      database.createObjectStore('meta', { keyPath: 'id' })
    },
  })
  await engawa.put('entries', ENGAWA_ENTRY)
  engawa.close()
  const tsugite = await openDB('tsugite', 1, {
    upgrade(database) {
      for (const store of ['fragments', 'bindings', 'works']) database.createObjectStore(store, { keyPath: 'id' })
    },
  })
  await tsugite.put('fragments', TSUGITE_FRAGMENT)
  tsugite.close()
  const ishizue = await openDB('ishizue', 1, {
    upgrade(database) {
      database.createObjectStore('stones', { keyPath: 'id' })
    },
  })
  await ishizue.put('stones', ISHIZUE_STONE)
  ishizue.close()
  const tsumugi = await openDB('tsumugi', 2, {
    upgrade(database) {
      for (const store of ['threads', 'compass', 'waymarks']) database.createObjectStore(store, { keyPath: 'id' })
    },
  })
  await tsumugi.put('threads', TSUMUGI_THREAD)
  await tsumugi.put('compass', TSUMUGI_COMPASS)
  tsumugi.close()
  localStorage.setItem('engawa:locale', '"ja"')
  localStorage.setItem('engawa:theme', '"night"')
  localStorage.setItem('tsugite:climate', '"tropical"')
  localStorage.setItem('ishizue:cadence', '"box"')
  localStorage.setItem('tsumugi:focusMood', '"neighborly"')
  localStorage.setItem('tsumugi:logLock', '{"salt":"x","hash":"y","iterations":1}')
  localStorage.setItem('unrelated', 'keep me')
}

beforeEach(() => {
  localStorage.clear() // test setup only: the app itself never does this
})

describe('clear all Shikii data', () => {
  it('removes Shikii’s database, keys and data caches, and nothing of Engawa’s, Tsugite’s, Ishizue’s or Tsumugi’s', async () => {
    await seedNeighbors()
    await addNote({ kind: 'observation', context: 'The shopkeeper paused with both hands.' })
    await addPosture({ text: 'Listen first.', pinned: true })
    writePreference('situation', 'arrival')
    writePreference('locale', 'id')
    await setPasscode('1234', 1000)
    const caches = fakeCaches([
      'shikii-later-data-v1',
      'shikii-precache-v2-https://bowo-prasetyo.github.io/shikii/',
      'workbox-precache-v2-https://bowo-prasetyo.github.io/engawa/',
      'engawa-sounds',
      'tsugite-models-v1',
      'tsugite-precache-v2-https://bowo-prasetyo.github.io/tsugite/',
      'ishizue-precache-v2-https://bowo-prasetyo.github.io/ishizue/',
      'ishizue-later-data-v1',
      'tsumugi-precache-v2-https://bowo-prasetyo.github.io/tsumugi/',
      'tsumugi-later-data-v1',
    ])

    const result = await clearAllShikiiData({ storage: localStorage, cacheStorage: caches })
    expect(result).toEqual({ storageBlocked: false })

    // Shikii is gone, the lock included...
    expect(await listNotes()).toEqual([])
    expect(await listPostures()).toEqual([])
    expect(Object.keys(localStorage).filter((k) => k.startsWith('shikii:'))).toEqual([])
    expect(caches.names()).not.toContain('shikii-later-data-v1')
    // ...but its offline app shell stays (it holds no visitor data).
    expect(caches.names()).toContain('shikii-precache-v2-https://bowo-prasetyo.github.io/shikii/')

    // Engawa is untouched.
    const engawa = await openDB('engawa', 2)
    expect(await engawa.getAll('entries')).toEqual([ENGAWA_ENTRY])
    engawa.close()
    expect(localStorage.getItem('engawa:locale')).toBe('"ja"')
    expect(localStorage.getItem('engawa:theme')).toBe('"night"')
    expect(caches.names()).toContain('workbox-precache-v2-https://bowo-prasetyo.github.io/engawa/')
    expect(caches.names()).toContain('engawa-sounds')

    // Tsugite is untouched.
    const tsugite = await openDB('tsugite', 1)
    expect(await tsugite.getAll('fragments')).toEqual([TSUGITE_FRAGMENT])
    tsugite.close()
    expect(localStorage.getItem('tsugite:climate')).toBe('"tropical"')
    expect(caches.names()).toContain('tsugite-models-v1')
    expect(caches.names()).toContain('tsugite-precache-v2-https://bowo-prasetyo.github.io/tsugite/')

    // Ishizue is untouched.
    const ishizue = await openDB('ishizue', 1)
    expect(await ishizue.getAll('stones')).toEqual([ISHIZUE_STONE])
    ishizue.close()
    expect(localStorage.getItem('ishizue:cadence')).toBe('"box"')
    expect(caches.names()).toContain('ishizue-precache-v2-https://bowo-prasetyo.github.io/ishizue/')
    expect(caches.names()).toContain('ishizue-later-data-v1')

    // Tsumugi is untouched, its own lock included.
    const tsumugi = await openDB('tsumugi', 2)
    expect(await tsumugi.getAll('threads')).toEqual([TSUMUGI_THREAD])
    expect(await tsumugi.getAll('compass')).toEqual([TSUMUGI_COMPASS])
    tsumugi.close()
    expect(localStorage.getItem('tsumugi:focusMood')).toBe('"neighborly"')
    expect(localStorage.getItem('tsumugi:logLock')).toBe('{"salt":"x","hash":"y","iterations":1}')
    expect(caches.names()).toContain('tsumugi-precache-v2-https://bowo-prasetyo.github.io/tsumugi/')
    expect(caches.names()).toContain('tsumugi-later-data-v1')

    expect(localStorage.getItem('unrelated')).toBe('keep me')
    await closeDb()
  })

  it('reports when the browser blocks clearing settings, and still deletes the notes', async () => {
    await addNote({ takeaway: 'Still here?' })
    const blocked = {
      get length() { throw new Error('SecurityError') },
    }
    const result = await clearAllShikiiData({ storage: blocked, cacheStorage: fakeCaches([]) })
    expect(result).toEqual({ storageBlocked: true })
    expect(await listNotes()).toEqual([])
    await closeDb()
  })

  it('only treats prefixed, non-precache caches as clearable', () => {
    expect(isClearableCache('shikii-data-v1')).toBe(true)
    expect(isClearableCache('shikii-precache-v2-x')).toBe(false)
    expect(isClearableCache('engawa-anything')).toBe(false)
    expect(isClearableCache('tsugite-models-v1')).toBe(false)
    expect(isClearableCache('ishizue-later-data-v1')).toBe(false)
    expect(isClearableCache('tsumugi-later-data-v1')).toBe(false)
    expect(isClearableCache('workbox-precache-v2-x')).toBe(false)
  })

  it('never clears storage wholesale, sends Clear-Site-Data or deletes a database by hand', async () => {
    const { readFileSync, readdirSync } = await import('node:fs')
    const files = readdirSync('src', { recursive: true }).filter((f) => /\.(js|vue)$/.test(f))
    for (const file of files) {
      // Comments may name these calls to warn against them; code may not.
      const source = readFileSync(`src/${file}`, 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '')
      expect(source, file).not.toMatch(/localStorage\.clear\(|sessionStorage\.clear\(|Clear-Site-Data|indexedDB\.deleteDatabase|caches\.delete\(/)
    }
  })

  it('opens only the "shikii" database and registers the worker at the app root', async () => {
    const { readFileSync } = await import('node:fs')
    expect(readFileSync('src/services/storage.js', 'utf8')).toMatch(/export const DB_NAME = 'shikii'/)
    expect(readFileSync('src/main.js', 'utf8')).toMatch(/register\(new URL\('sw\.js', root\), \{ scope: root\.pathname \}\)/)
    expect(readFileSync('vite.config.js', 'utf8')).toMatch(/cacheId: 'shikii'/)
  })
})
