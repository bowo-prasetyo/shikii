<script setup>
// Shikii's mark (docs/BRAND.md §2): a doorway with its sill. Drawn from the
// same numbers as public/icon.svg (src/brand/mark.js). The frame and the
// sliding panel take the text colour (ink by day, Kinari by night), and the
// pull in the panel shows the ground; the sill is always the accent of the theme.
import { shapes } from '../brand/mark.js'

defineProps({
  size: { type: Number, default: 32 },
})

const parts = shapes()
</script>

<template>
  <svg class="brand-mark" :width="size" :height="size" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <rect
      v-for="(s, i) in parts"
      :key="i"
      :class="s.part"
      v-bind="s.rect"
    />
  </svg>
</template>

<style scoped>
.brand-mark { flex: none; color: var(--text); }
.frame, .panel { fill: currentColor; }
.sill { fill: var(--accent); }
</style>
