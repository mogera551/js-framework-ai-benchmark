<!-- REFERENCE 06 of n-lost-update-from-stale-read (vue) — a record whose two keys are each set from the same earlier snapshot.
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

const byKey = ref<Record<string, number>>({});

const bumpTwice = () => {
  byKey.value = { ...byKey.value, a: 1 };
  byKey.value = { ...byKey.value, b: 1 };
};
</script>

<template><button data-btn="06" @click="bumpTwice">{{ Object.keys(byKey).length }}</button></template>
