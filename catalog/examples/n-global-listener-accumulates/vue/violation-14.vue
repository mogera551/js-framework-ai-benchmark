<!-- VIOLATION 14 of n-global-listener-accumulates (vue) — a listener on a shared node outside the view.
     Registered when the view appears and never removed, so showing the view
     twice answers one event twice. -->
<script lang="ts">
/** Make the one event happen. */
export const fire = async (tick: () => Promise<void>) => {
  shared.dispatchEvent(new Event('app:signal'));
  await tick();
};
</script>

<script setup lang="ts">
import { onMounted } from 'vue';
import { shared } from './_world';

const props = defineProps<{ onSignal: () => void }>();

const h = () => props.onSignal();

onMounted(() => {
  shared.addEventListener('app:signal', h);
});

// No onUnmounted, so nothing removes it.
</script>

<template><span data-watcher="14" /></template>
