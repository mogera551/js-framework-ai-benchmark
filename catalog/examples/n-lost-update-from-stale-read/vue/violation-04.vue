<!-- VIOLATION 04 of n-lost-update-from-stale-read (vue) — an object whose two fields are each set from the same earlier snapshot.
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

const pair = ref({ a: 0, b: 0 });

const bumpTwice = () => {
  const seen = pair.value;
  pair.value = { ...seen, a: seen.a + 1 };
  pair.value = { ...seen, b: seen.b + 1 };
};
</script>

<template><button data-btn="04" @click="bumpTwice">{{ pair.a + pair.b }}</button></template>
