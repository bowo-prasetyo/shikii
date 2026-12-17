<script setup>
// The Threshold (design §4.1): the pinned Personal Posture, one curated card,
// a gentle situation filter and another card on request. The same card shows
// all day for the same situation; nothing about drawing cards is stored or
// counted. Until reviewed cards ship, the doorway says so plainly and points
// to the Field Notes (docs/CONTENT.md §7).
import { computed, onMounted, ref, shallowRef } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from '../i18n/index.js'
import { SITUATIONS, loadThresholds, pickThreshold } from '../services/thresholds.js'
import { getPinnedPosture } from '../services/storage.js'
import { readPreference, writePreference } from '../services/settings.js'
import ThresholdCard from '../components/ThresholdCard.vue'

const { t } = useI18n()
const thresholds = shallowRef([])
const failed = ref(false)
const loaded = ref(false)
const situation = ref(readPreference('situation'))
const turn = ref(0)
const posture = ref(null)

onMounted(async () => {
  getPinnedPosture()
    .then((item) => (posture.value = item))
    .catch(() => {})
  try {
    thresholds.value = (await loadThresholds()).thresholds
  } catch {
    failed.value = true
  }
  loaded.value = true
})

const card = computed(() => pickThreshold(thresholds.value, { situation: situation.value, turn: turn.value }))
const deckEmpty = computed(() => loaded.value && !failed.value && thresholds.value.length === 0)

function chooseSituation(value) {
  if (writePreference('situation', value)) situation.value = value
  turn.value = 0
}
</script>

<template>
  <div class="page stack threshold">
    <h1>{{ t('threshold.title') }}</h1>
    <p class="muted">{{ t('threshold.intro') }}</p>

    <aside v-if="posture" class="posture" aria-labelledby="posture-title">
      <h2 id="posture-title" class="small muted">{{ t('threshold.posture') }}</h2>
      <p :lang="posture.locale">{{ posture.text }}</p>
    </aside>

    <fieldset v-if="thresholds.length" class="choices">
      <legend>{{ t('situations.label') }}</legend>
      <label v-for="name in ['all', ...SITUATIONS]" :key="name" class="choice">
        <input type="radio" name="situation" :value="name" :checked="situation === name" @change="chooseSituation(name)" />
        <span>{{ t(`situations.${name}`) }}</span>
      </label>
    </fieldset>

    <div aria-live="polite">
      <ThresholdCard v-if="card" :card="card" />
      <p v-else-if="failed" class="muted">{{ t('threshold.loadFailed') }}</p>
      <p v-else-if="deckEmpty" class="quiet-doorway panel">{{ t('threshold.noCards') }}</p>
      <p v-else-if="loaded" class="muted">{{ t('threshold.empty') }}</p>
    </div>

    <div class="actions">
      <button v-if="card" type="button" @click="turn++">{{ t('threshold.another') }}</button>
      <RouterLink v-if="card" class="button primary" :to="{ path: '/notes', query: { card: card.id } }">{{ t('threshold.write') }}</RouterLink>
      <RouterLink v-else-if="loaded" class="button" to="/notes">{{ t('threshold.writeFree') }}</RouterLink>
    </div>
    <p class="small muted">{{ t('threshold.noPressure') }}</p>
    <p class="small"><RouterLink to="/support">{{ t('nav.support') }}</RouterLink></p>
  </div>
</template>

<style scoped>
.actions { display: flex; flex-wrap: wrap; gap: 0.75rem; }
/* The pinned posture: soft, above the card, read before stepping in. */
.posture {
  border-left: 3px solid var(--accent);
  padding: 0.25rem 0 0.25rem 1rem;
}
.posture h2 { font-family: var(--font-sans); font-weight: 500; letter-spacing: 0.06em; margin: 0 0 0.25rem; }
.posture p { font-family: var(--font-serif); font-size: 1.1rem; margin: 0; overflow-wrap: anywhere; }
.quiet-doorway { border-bottom: 5px solid var(--accent); }
</style>
