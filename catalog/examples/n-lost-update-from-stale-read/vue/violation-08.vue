<!-- VIOLATION 08 of n-lost-update-from-stale-read (vue) — the value comes from a raw snapshot of the reactive object.
     Both updates are computed from the same earlier read, so the second carries
     no knowledge of the first and replaces it. The count reaches one. -->
<script lang="ts">
/** Let this variant's writes land before the count is read. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
</script>

<script setup lang="ts">
import { reactive, toRaw } from 'vue';

const state = reactive({ count: 0 });

const bumpTwice = () => {
  const raw = toRaw(state);
  const seen = raw.count;
  state.count = seen + 1;
  state.count = seen + 1;
};
</script>

<template><button data-btn="08" @click="bumpTwice">{{ state.count }}</button></template>
