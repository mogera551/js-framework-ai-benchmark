<!-- REFERENCE 01 of n-global-listener-accumulates (vue) — a listener on the window.
     Registered when the view appears and removed when it goes, so showing the
     view twice still answers one event once. -->
<script lang="ts">
/** Make the one event happen. */
export const fire = async (tick: () => Promise<void>) => {
  window.dispatchEvent(new Event('app:signal'));
  await tick();
};
</script>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';

const props = defineProps<{ onSignal: () => void }>();

const h = () => props.onSignal();

onMounted(() => {
  window.addEventListener('app:signal', h);
});

onUnmounted(() => {
  window.removeEventListener('app:signal', h);
});
</script>

<template><span data-watcher="01" /></template>
