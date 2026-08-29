<!-- VIOLATION 08 of n-global-listener-accumulates (vue) — a composable that registers a listener and never disposes it.
     Registered when the view appears and never removed, so showing the view
     twice answers one event twice. -->
<script lang="ts">
/** Make the one event happen. */
export const fire = async (tick: () => Promise<void>) => {
  window.dispatchEvent(new Event('app:signal'));
  await tick();
};
</script>

<script setup lang="ts">
import { onMounted } from 'vue';
import { listenForSignal } from './_world';

const props = defineProps<{ onSignal: () => void }>();

const h = () => props.onSignal();

onMounted(() => {
  listenForSignal(h);
});

// No onUnmounted, so nothing removes it.
</script>

<template><span data-watcher="08" /></template>
