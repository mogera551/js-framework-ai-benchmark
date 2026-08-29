<!-- REFERENCE 11 of n-lost-update-from-stale-read (vue) — the two writes sit in two separate promise continuations.
     Each update reads the value at the moment it writes it, so both land and
     the count reaches two. -->
<script lang="ts">
/** Let this variant's writes land before the count is read. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
  await tick();
};
</script>

<script setup lang="ts">
import { ref } from 'vue';

const count = ref(0);

const bumpTwice = () => {
  void Promise.resolve().then(() => { count.value += 1; });
  void Promise.resolve().then(() => { count.value += 1; });
};
</script>

<template><button data-btn="11" @click="bumpTwice">{{ count }}</button></template>
