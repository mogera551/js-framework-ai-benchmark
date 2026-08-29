<!-- REFERENCE 15 of n-lost-update-from-stale-read (vue) — the writes go through a helper that drops a repeat.
     Each update is expressed against whatever the value is when it is applied,
     so the helper is handed two different things and both land. -->
<script lang="ts">
/** Let this variant's writes land before the count is read. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
</script>

<script setup lang="ts">
import { ref } from 'vue';

const count = ref(0);
let last: ((p: number) => number) | null = null;

/** Skip a write that asks for what was last asked for. */
const write = (f: (p: number) => number) => {
  if (last === f) return;
  last = f;
  count.value = f(count.value);
};

const bumpTwice = () => { write((p) => p + 1); write((p) => p + 1); };
</script>

<template><button data-btn="15" @click="bumpTwice">{{ count }}</button></template>
