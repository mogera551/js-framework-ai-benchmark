<!-- REFERENCE 14 of n-lost-update-from-stale-read (vue) — the second write is queued as a microtask that reads the same value.
     Each update reads the value at the moment it writes it, so both land and
     the count reaches two. -->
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
  const bump = () => { count.value += 1; };
  bump();
  queueMicrotask(bump);
};
</script>

<template><button data-btn="14" @click="bumpTwice">{{ count }}</button></template>
