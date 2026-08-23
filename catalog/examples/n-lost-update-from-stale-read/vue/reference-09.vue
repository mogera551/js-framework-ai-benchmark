<!-- REFERENCE 09 of n-lost-update-from-stale-read (vue) — a shallow ref is replaced wholesale twice from the same object.
     Each update reads the value at the moment it writes it, so both land and
     the count reaches two. -->
<script lang="ts">
/** Let this variant's writes land before the count is read. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
</script>

<script setup lang="ts">
import { shallowRef } from 'vue';

const pair = shallowRef({ a: 0, b: 0 });

const bumpTwice = () => {
  pair.value = { ...pair.value, a: pair.value.a + 1 };
  pair.value = { ...pair.value, b: pair.value.b + 1 };
};
</script>

<template><button data-btn="09" @click="bumpTwice">{{ pair.a + pair.b }}</button></template>
