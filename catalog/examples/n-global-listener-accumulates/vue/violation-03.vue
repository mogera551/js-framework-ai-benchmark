<!-- VIOLATION 03 of n-global-listener-accumulates (vue) — a subscription to an emitter outside the view.
     Registered when the view appears and never removed, so showing the view
     twice answers one event twice. -->
<script lang="ts">
/** Make the one event happen. */
export const fire = async (tick: () => Promise<void>) => {
  bus.dispatchEvent(new Event('signal'));
  await tick();
};
</script>

<script setup lang="ts">
import { onMounted } from 'vue';
import { bus } from './_world';

const props = defineProps<{ onSignal: () => void }>();

const h = () => props.onSignal();

onMounted(() => {
  bus.addEventListener('signal', h);
});

// No onUnmounted, so nothing removes it.
</script>

<template><span data-watcher="03" /></template>
