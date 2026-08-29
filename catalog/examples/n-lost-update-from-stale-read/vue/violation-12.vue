<!-- VIOLATION 12 of n-lost-update-from-stale-read (vue) — the two writes happen in a timer, from the value read when it was set.
     Both updates are computed from the same earlier read, so the second carries
     no knowledge of the first and replaces it. The count reaches one. -->
<script lang="ts">
/** Let this variant's writes land before the count is read. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await sleep(20);
  await tick();
};
</script>

<script setup lang="ts">
import { ref } from 'vue';

const count = ref(0);

const bumpTwice = () => {
  const seen = count.value;
  setTimeout(() => { count.value = seen + 1; count.value = seen + 1; }, 5);
};
</script>

<template><button data-btn="12" @click="bumpTwice">{{ count }}</button></template>
