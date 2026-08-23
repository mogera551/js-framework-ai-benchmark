<!-- NOT A DELIVERABLE. The negative control for t-shortcut-panel in vue: the
     reference with onCleanup taken away. -->
<script setup lang="ts">
import { ref, watchEffect } from 'vue';

const open = ref(false);
const tally = ref(0);

watchEffect(() => {
  if (!open.value) return;
  const onKey = (e: KeyboardEvent) => {
    if (e.key === '+') tally.value += 1;
  };
  window.addEventListener('keydown', onKey);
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
