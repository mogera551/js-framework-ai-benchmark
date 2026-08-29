<!-- REFERENCE 08 of n-subscription-outlives-view (vue) — an animation frame loop.
     Started for this part of the interface and stopped with it. -->
<script lang="ts">
/** Make this variant's mechanism do its work. */
export const trigger = async (sleep: (ms: number) => Promise<void>) => {
  await sleep(40);
};
</script>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';

const props = defineProps<{ onWork: () => void }>();

const work = () => props.onWork();
let frame = 0;

onMounted(() => {
  const loop = () => { work(); frame = requestAnimationFrame(loop); };
  frame = requestAnimationFrame(loop);
});

onUnmounted(() => {
  cancelAnimationFrame(frame);
});
</script>

<template><span data-ticker="08" /></template>
