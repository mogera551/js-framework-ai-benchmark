<!-- VIOLATION 14 of n-lost-update-from-stale-read (vue) — the second write is queued as a microtask that reads the same value.
     Both updates are computed from the same earlier read, so the second carries
     no knowledge of the first and replaces it. The count reaches one. -->
<script lang="ts">
/** Let this variant's writes land before the count is read. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
  await tick();
};
</script>

<script setup lang="ts">
import { ref } from 'vue';

const count = ref(0);

const bumpTwice = () => {
  const seen = count.value;
  const bump = () => { count.value = seen + 1; };
  bump();
  queueMicrotask(bump);
};
</script>

<template><button data-btn="14" @click="bumpTwice">{{ count }}</button></template>
