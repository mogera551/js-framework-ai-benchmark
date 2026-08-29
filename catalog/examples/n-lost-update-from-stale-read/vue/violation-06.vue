<!-- VIOLATION 06 of n-lost-update-from-stale-read (vue) — a record whose two keys are each set from the same earlier snapshot.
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

const byKey = ref<Record<string, number>>({});

const bumpTwice = () => {
  const seen = byKey.value;
  byKey.value = { ...seen, a: 1 };
  byKey.value = { ...seen, b: 1 };
};
</script>

<template><button data-btn="06" @click="bumpTwice">{{ Object.keys(byKey).length }}</button></template>
