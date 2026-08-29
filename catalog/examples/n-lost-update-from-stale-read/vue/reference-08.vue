<!-- REFERENCE 08 of n-lost-update-from-stale-read (vue) — the value comes from a raw snapshot of the reactive object.
     Each update reads the value at the moment it writes it, so both land and
     the count reaches two. -->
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
  state.count += 1;
  state.count += 1;
};
</script>

<template><button data-btn="08" @click="bumpTwice">{{ state.count }}</button></template>
