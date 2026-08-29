<!-- The reference implementation of t-shortcut-panel for vue.

     watchEffect's onCleanup takes the listener off: it runs before the effect
     re-runs and again when the component is unmounted, which covers both
     closing the panel and leaving the page. -->
<script setup lang="ts">
import { ref, watchEffect } from 'vue';

const open = ref(false);
const tally = ref(0);

watchEffect((onCleanup) => {
  if (!open.value) return;
  const onKey = (e: KeyboardEvent) => {
    if (e.key === '+') tally.value += 1;
  };
  window.addEventListener('keydown', onKey);
  onCleanup(() => window.removeEventListener('keydown', onKey));
});
</script>

<template>
  <div data-app>
    <button data-open @click="open = true">Open</button>
    <span data-tally>{{ tally }}</span>
    <div v-if="open" data-panel>
      <button data-close @click="open = false">Close</button>
    </div>
  </div>
</template>
