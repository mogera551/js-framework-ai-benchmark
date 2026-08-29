<!-- VIOLATION 07 of n-subscription-outlives-view (vue) — a window message listener.
     Started for this part of the interface and never stopped, so its work
     continues after the part is gone. -->
<script lang="ts">
/** Make this variant's mechanism do its work. */
export const trigger = async (tick: () => Promise<void>) => {
  window.postMessage('x', '*');
  await tick();
  await tick();
};
</script>

<script setup lang="ts">
import { onMounted } from 'vue';

const props = defineProps<{ onWork: () => void }>();

const work = () => props.onWork();

onMounted(() => {
  window.addEventListener('message', work);
});

// No onUnmounted, so nothing stops it.
</script>

<template><span data-ticker="07" /></template>
