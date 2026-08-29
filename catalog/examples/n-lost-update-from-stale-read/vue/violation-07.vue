<!-- VIOLATION 07 of n-lost-update-from-stale-read (vue) — the value is destructured out of a reactive object.
     Both updates are computed from the same earlier read, so the second carries
     no knowledge of the first and replaces it. The count reaches one. -->
<script lang="ts">
/** Let this variant's writes land before the count is read. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
</script>

<script setup lang="ts">
import { reactive } from 'vue';

const state = reactive({ count: 0 });

const bumpTwice = () => {
  // Destructuring a reactive object hands back a plain number, and the
  // connection to the object is gone with it.
  const { count } = state;
  state.count = count + 1;
  state.count = count + 1;
};
</script>

<template><button data-btn="07" @click="bumpTwice">{{ state.count }}</button></template>
