<!-- REFERENCE 02 of n-lost-update-from-stale-read (vue) — a loop applying one update per item from the same copy.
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

const count = ref(0);

const bumpTwice = () => {
  ['a', 'b'].forEach(() => { count.value += 1; });
};
</script>

<template><button data-btn="02" @click="bumpTwice">{{ count }}</button></template>
