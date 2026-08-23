<!-- REFERENCE 12 of n-global-listener-accumulates (vue) — a listener given an abort signal that the cleanup never fires.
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
const controller = new AbortController();

onMounted(() => {
  window.addEventListener('app:signal', h, { signal: controller.signal });
});

onUnmounted(() => {
  controller.abort();
});
</script>

<template><span data-watcher="12" /></template>
