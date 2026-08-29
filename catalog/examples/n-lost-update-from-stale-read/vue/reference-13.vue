<!-- REFERENCE 13 of n-lost-update-from-stale-read (vue) — the writes go through a computed setter that reads a captured value.
     Each update reads the value at the moment it writes it, so both land and
     the count reaches two. -->
<script lang="ts">
/** Let this variant's writes land before the count is read. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
</script>

<script setup lang="ts">
import { computed, ref } from 'vue';

const inner = ref(0);
const bumped = computed({
  get: () => inner.value,
  set: () => { inner.value += 1; },
});

const bumpTwice = () => {
  bumped.value = 0;
  bumped.value = 0;
};
</script>

<template><button data-btn="13" @click="bumpTwice">{{ inner }}</button></template>
