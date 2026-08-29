<!-- VIOLATION 13 of n-lost-update-from-stale-read (vue) — the writes go through a computed setter that reads a captured value.
     Both updates are computed from the same earlier read, so the second carries
     no knowledge of the first and replaces it. The count reaches one. -->
<script lang="ts">
/** Let this variant's writes land before the count is read. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
</script>

<script setup lang="ts">
import { computed, ref } from 'vue';

const inner = ref(0);
const seenAtSetup = inner.value;
const bumped = computed({
  get: () => inner.value,
  // Reads the value captured when the component was created, not the current one.
  set: () => { inner.value = seenAtSetup + 1; },
});

const bumpTwice = () => {
  bumped.value = 0;
  bumped.value = 0;
};
</script>

<template><button data-btn="13" @click="bumpTwice">{{ inner }}</button></template>
