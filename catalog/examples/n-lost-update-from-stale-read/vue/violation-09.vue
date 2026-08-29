<!-- VIOLATION 09 of n-lost-update-from-stale-read (vue) — a shallow ref is replaced wholesale twice from the same object.
     Both updates are computed from the same earlier read, so the second carries
     no knowledge of the first and replaces it. The count reaches one. -->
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
  const seen = pair.value;
  pair.value = { a: seen.a + 1, b: seen.b };
  pair.value = { a: seen.a, b: seen.b + 1 };
};
</script>

<template><button data-btn="09" @click="bumpTwice">{{ pair.a + pair.b }}</button></template>
