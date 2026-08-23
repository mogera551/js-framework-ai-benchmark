<!-- VIOLATION 02 of n-lost-update-from-stale-read (vue) — a loop applying one update per item from the same copy.
     Both updates are computed from the same earlier read, so the second carries
     no knowledge of the first and replaces it. The count reaches one. -->
<script lang="ts">
/** Let this variant's writes land before the count is read. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
</script>

<script setup lang="ts">
import { ref } from 'vue';

const count = ref(0);

const bumpTwice = () => {
  const seen = count.value;
  ['a', 'b'].forEach(() => { count.value = seen + 1; });
};
</script>

<template><button data-btn="02" @click="bumpTwice">{{ count }}</button></template>
