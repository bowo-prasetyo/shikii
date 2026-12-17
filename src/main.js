import { createApp } from 'vue'
import './styles/sanctuary.css'
import App from './App.vue'
import { createAppRouter } from './router.js'
import { applyDocumentLang } from './i18n/index.js'
import { appRoot, pageLocale } from './i18n/pages.js'
import { watchForUpdates } from './services/updates.js'
import { useNotesLock } from './composables/useNotesLock.js'
import './composables/usePreferences.js' // applies the theme before the first paint

applyDocumentLang()
createApp(App).use(createAppRouter()).mount('#app')

// Offline support. The service worker lives at the app root (/shikii/) and
// covers every language's page, including ./ja/ and ./id/, which are one
// folder down; never the origin root, which the siblings share (design §2.2, §2.4).
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  addEventListener('load', () => {
    const root = appRoot(location.href, pageLocale())
    const registration = navigator.serviceWorker.register(new URL('sw.js', root), { scope: root.pathname })
    registration.catch(() => {}) // Shikii still works online without the worker.
    // A reload would lock unlocked Field Notes, so that waits for the visitor.
    const lock = useNotesLock()
    watchForUpdates({ registration, busy: () => lock.state.status === 'unlocked' })
  })
}
