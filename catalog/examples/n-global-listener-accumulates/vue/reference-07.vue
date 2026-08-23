<!-- REFERENCE 07 of n-global-listener-accumulates (vue) — a broadcast channel left open.
     Registered when the view appears and removed when it goes, so showing the
     view twice still answers one event once. -->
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
import { onMounted, onUnmounted } from 'vue';
import { CHANNEL } from './_world';

const props = defineProps<{ onSignal: () => void }>();

const h = () => props.onSignal();
const channel = new BroadcastChannel(CHANNEL);

onMounted(() => {
  channel.onmessage = () => h();
});

onUnmounted(() => {
  channel.close();
});
</script>

<template><span data-watcher="07" /></template>
