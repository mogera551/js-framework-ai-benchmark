<!-- REFERENCE 10 of n-lost-update-from-stale-read (vue) — both writes happen after an await, from the value read before it.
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
  void (async () => {
    await Promise.resolve();
    count.value += 1;
    count.value += 1;
  })();
};
</script>

<template><button data-btn="10" @click="bumpTwice">{{ count }}</button></template>
