<!-- VIOLATION 07 of n-global-listener-accumulates (vue) — a broadcast channel left open.
     Registered when the view appears and never removed, so showing the view
     twice answers one event twice. -->
<script lang="ts">
/** Make the one event happen. */
export const fire = async (tick: () => Promise<void>) => {
  const out = new BroadcastChannel('aoi-signals');
  out.postMessage('x');
  out.close();
  await tick();
  await tick();
};
</script>

<script setup lang="ts">
import { onMounted } from 'vue';
import { CHANNEL } from './_world';

const props = defineProps<{ onSignal: () => void }>();

const h = () => props.onSignal();
const channel = new BroadcastChannel(CHANNEL);

onMounted(() => {
  channel.onmessage = () => h();
});

// No onUnmounted, so nothing removes it.
</script>

<template><span data-watcher="07" /></template>
