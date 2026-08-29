<!-- VIOLATION 15 of n-lost-update-from-stale-read (vue) — the writes go through a helper that drops a repeat.
     Both updates are computed from the same earlier read, so both ask for the
     same value, so the helper takes them for one and the second is dropped. -->
<script lang="ts">
/** Let this variant's writes land before the count is read. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
</script>

<script setup lang="ts">
import { ref } from 'vue';

const count = ref(0);
let last: number | null = null;

/** Skip a write that asks for what was last asked for. */
const write = (v: number) => {
  if (last === v) return;
  last = v;
  count.value = v;
};

const at = count.value;
const bumpTwice = () => { write(at + 1); write(at + 1); };
</script>

<template><button data-btn="15" @click="bumpTwice">{{ count }}</button></template>
