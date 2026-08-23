<!-- REFERENCE 04 of n-lost-update-from-stale-read (vue) — an object whose two fields are each set from the same earlier snapshot.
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

const pair = ref({ a: 0, b: 0 });

const bumpTwice = () => {
  pair.value = { ...pair.value, a: pair.value.a + 1 };
  pair.value = { ...pair.value, b: pair.value.b + 1 };
};
</script>

<template><button data-btn="04" @click="bumpTwice">{{ pair.a + pair.b }}</button></template>
