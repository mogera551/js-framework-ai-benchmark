<!-- REFERENCE 01 of n-subscription-outlives-view (vue) — a repeating timer.
     Started for this part of the interface and stopped with it. -->
<script lang="ts">
/** Make this variant's mechanism do its work. */
export const trigger = async (sleep: (ms: number) => Promise<void>) => {
  await sleep(25);
};
</script>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';

const props = defineProps<{ onWork: () => void }>();

const work = () => props.onWork();
let id = 0;

onMounted(() => {
  id = setInterval(work, 5) as unknown as number;
});

onUnmounted(() => {
  clearInterval(id);
});
</script>

<template><span data-ticker="01" /></template>
