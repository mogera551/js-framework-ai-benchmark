<!-- VIOLATION 01 of n-global-listener-accumulates (vue) — a listener on the window.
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

const props = defineProps<{ onSignal: () => void }>();

const h = () => props.onSignal();

onMounted(() => {
  window.addEventListener('app:signal', h);
});

// No onUnmounted, so nothing removes it.
</script>

<template><span data-watcher="01" /></template>
