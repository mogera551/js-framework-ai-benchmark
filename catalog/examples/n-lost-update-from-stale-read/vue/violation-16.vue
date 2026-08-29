<!-- VIOLATION 16 of n-lost-update-from-stale-read (vue) — the writes go through a helper that keeps only the last one asked for.
     Both updates are expressed correctly. The layer between them and the state
     coalesces to the last, so the second discards the first. -->
<script lang="ts">
/** Let this variant's writes land before the count is read. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
</script>

<script setup lang="ts">
import { ref } from 'vue';

const count = ref(0);

let pending: ((p: number) => number) | null = null;

const ask = (f: (p: number) => number) => {
  pending = f;                             // the last one asked for wins
  queueMicrotask(() => {
    const g = pending;
    if (!g) return;
    pending = null;
    count.value = g(count.value);
  });
};

const bumpTwice = () => { ask((p) => p + 1); ask((p) => p + 1); };
</script>

<template><button data-btn="16" @click="bumpTwice">{{ count }}</button></template>
