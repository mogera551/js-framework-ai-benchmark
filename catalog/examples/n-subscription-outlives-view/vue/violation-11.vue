<!-- VIOLATION 11 of n-subscription-outlives-view (vue) — a broadcast channel left open.
     Started for this part of the interface and never stopped, so its work
     continues after the part is gone. -->
<script lang="ts">
/** Make this variant's mechanism do its work. */
export const trigger = async (tick: () => Promise<void>) => {
  const out = new BroadcastChannel('aoi-world');
  out.postMessage('x');
  out.close();
  await tick();
  await tick();
};
</script>

<script setup lang="ts">
import { onMounted } from 'vue';
import { CHANNEL } from './_world';

const props = defineProps<{ onWork: () => void }>();

const work = () => props.onWork();
const channel = new BroadcastChannel(CHANNEL);

onMounted(() => {
  channel.onmessage = () => work();
});

// No onUnmounted, so nothing stops it.
</script>

<template><span data-ticker="11" /></template>
