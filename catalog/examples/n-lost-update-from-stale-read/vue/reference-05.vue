<!-- REFERENCE 05 of n-lost-update-from-stale-read (vue) — a list whose two appends each start from the same earlier snapshot.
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

const items = ref<string[]>([]);

const bumpTwice = () => {
  items.value = [...items.value, 'a'];
  items.value = [...items.value, 'b'];
};
</script>

<template><button data-btn="05" @click="bumpTwice">{{ items.length }}</button></template>
