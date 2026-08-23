<!-- VIOLATION 13 of n-global-listener-accumulates (vue) — a cleanup that removes from a different target than it registered on.
     Registered when the view appears and not removed by the cleanup that
     tries to remove it, so showing the view
     twice answers one event twice. -->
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
  window.removeEventListener('app:signal', h);
});
</script>

<template><span data-watcher="13" /></template>
