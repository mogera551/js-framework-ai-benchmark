<!-- REFERENCE 02 of n-global-listener-accumulates (vue) — a listener on the document.
     Registered when the view appears and removed when it goes, so showing the
     view twice still answers one event once. -->
<script lang="ts">
/** Make the one event happen. */
export const fire = async (tick: () => Promise<void>) => {
  document.dispatchEvent(new Event('app:signal'));
  await tick();
};
</script>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';

const props = defineProps<{ onSignal: () => void }>();

const h = () => props.onSignal();

onMounted(() => {
  document.addEventListener('app:signal', h);
});

onUnmounted(() => {
  document.removeEventListener('app:signal', h);
});
</script>

<template><span data-watcher="02" /></template>
