<script setup>
// A Threshold card (design §3.3, §4.1): What to Notice, Why It Matters and A
// Gentle Move, with a soft line above it naming where the moment is often
// met, when the card has one. No "done" state: nothing here is ticked off.
import { computed } from 'vue'
import { useI18n } from '../i18n/index.js'
import { CARD_FIELDS, cardText } from '../services/thresholds.js'

const props = defineProps({
  card: { type: Object, required: true },
})

const { t, locale } = useI18n()
const parts = computed(() => CARD_FIELDS.map((field) => ({ field, ...cardText(props.card, field, locale.value) })))
const whereOften = computed(() => cardText(props.card, 'whereOften', locale.value))
</script>

<template>
  <article class="card" :aria-label="t('threshold.title')">
    <p v-if="whereOften" class="where small muted" :lang="whereOften.lang">{{ whereOften.text }}</p>
    <section v-for="part in parts" :key="part.field" class="part" :class="part.field" :aria-labelledby="`card-${part.field}`">
      <h2 :id="`card-${part.field}`" class="label">{{ t(`threshold.${part.field}`) }}</h2>
      <p class="words" :lang="part.lang">{{ part.text }}</p>
    </section>
  </article>
</template>

<style scoped>
.card {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  padding: 1.5rem 1.5rem 1.25rem;
  /* The sill: the accent line along the foot of the card. */
  border-bottom: 5px solid var(--accent);
}
.where { letter-spacing: 0.02em; margin-bottom: 1rem; }
.part + .part { margin-top: 1.25rem; padding-top: 1.25rem; border-top: 1px solid var(--line); }
.label {
  font-family: var(--font-sans);
  font-size: 0.85rem;
  font-weight: 500;
  letter-spacing: 0.06em;
  color: var(--text-muted);
  margin-bottom: 0.4rem;
}
.words { font-family: var(--font-serif); line-height: 1.75; margin: 0; }
.notice .words { font-size: 1.25rem; }
.whyItMatters .words, .gentleMove .words { font-size: 1.08rem; }
</style>
