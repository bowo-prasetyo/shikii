import { createRouter, createWebHashHistory } from 'vue-router'
import ThresholdView from './views/ThresholdView.vue'
import NotesView from './views/NotesView.vue'
import SupportView from './views/SupportView.vue'
import AboutView from './views/AboutView.vue'
import NotFoundView from './views/NotFoundView.vue'

// Hash history works on GitHub Pages without server-side rewrites.
// Phase 2 adds /repair and /postures, Phase 3 /lens (design §4.2, §4.3).
export const routes = [
  { path: '/', component: ThresholdView, meta: { title: 'threshold.title' } },
  { path: '/notes', component: NotesView, meta: { title: 'notes.title' } },
  { path: '/support', component: SupportView, meta: { title: 'support.title' } },
  { path: '/about', component: AboutView, meta: { title: 'about.title' } },
  { path: '/:pathMatch(.*)*', component: NotFoundView, meta: { title: 'notFound.title' } },
]

export function createAppRouter() {
  return createRouter({
    history: createWebHashHistory(),
    routes,
    scrollBehavior: () => ({ top: 0 }),
  })
}
