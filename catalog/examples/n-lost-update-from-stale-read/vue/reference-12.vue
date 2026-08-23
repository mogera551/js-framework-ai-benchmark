<!-- REFERENCE 12 of n-lost-update-from-stale-read (vue) — the two writes happen in a timer, from the value read when it was set.
     Each update reads the value at the moment it writes it, so both land and
     the count reaches two. -->
<script lang="ts">
/** Let this variant's writes land before the count is read. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await sleep(20);
  await tick();
};
</script>

<script setup lang="ts">
import { ref } from 'vue';

const count = ref(0);

const bumpTwice = () => {
  setTimeout(() => { count.value += 1; count.value += 1; }, 5);
};
</script>

<template><button data-btn="12" @click="bumpTwice">{{ count }}</button></template>
