<!-- VIOLATION 05 of n-lost-update-from-stale-read (vue) — a list whose two appends each start from the same earlier snapshot.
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

const items = ref<string[]>([]);

const bumpTwice = () => {
  const seen = items.value;
  items.value = [...seen, 'a'];
  items.value = [...seen, 'b'];
};
</script>

<template><button data-btn="05" @click="bumpTwice">{{ items.length }}</button></template>
