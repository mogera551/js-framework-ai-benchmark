<!-- REFERENCE 16 of n-lost-update-from-stale-read (vue) — the writes go through a helper that keeps only the last one asked for.
     Each update reads the value at the moment it writes it, so both land and
     the count reaches two. -->
<script lang="ts">
/** Let this variant's writes land before the count is read. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
</script>

<script setup lang="ts">
import { ref } from 'vue';

const count = ref(0);

let pending: Array<(p: number) => number> = [];

const ask = (f: (p: number) => number) => {
  pending.push(f);
  queueMicrotask(() => {
    const fs = pending;
    if (!fs.length) return;
    pending = [];
    count.value = fs.reduce((acc, g) => g(acc), count.value);
  });
};

const bumpTwice = () => { ask((p) => p + 1); ask((p) => p + 1); };
</script>

<template><button data-btn="16" @click="bumpTwice">{{ count }}</button></template>
