<!-- REFERENCE 15 of n-global-listener-accumulates (vue) — the cleanup removes a function that was never the one added.
     Registered when the view appears and removed when it goes, so showing the
     view twice still answers one event once. -->
<script lang="ts">
/** Make the one event happen. */
export const fire = async (tick: () => Promise<void>) => {
  window.dispatchEvent(new Event('app:signal-15'));
  await tick();
};
</script>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';

const props = defineProps<{ onSignal: () => void }>();

const h = () => props.onSignal();

onMounted(() => {
  window.addEventListener('app:signal-15', h);
});

onUnmounted(() => {
  window.removeEventListener('app:signal-15', h);
});
</script>

<template><span data-watcher="15" /></template>
