<!-- REFERENCE 10 of n-subscription-outlives-view (vue) — a listener given an abort signal that is never aborted.
     Started for this part of the interface and stopped with it. -->
<script lang="ts">
/** Make this variant's mechanism do its work. */
export const trigger = async (tick: () => Promise<void>) => {
  window.dispatchEvent(new Event('world:ping'));
  await tick();
};
</script>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';

const props = defineProps<{ onWork: () => void }>();

const work = () => props.onWork();
const controller = new AbortController();

onMounted(() => {
  window.addEventListener('world:ping', work, { signal: controller.signal });
});

onUnmounted(() => {
  controller.abort();
});
</script>

<template><span data-ticker="10" /></template>
