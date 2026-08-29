<!-- VIOLATION 15 of n-global-listener-accumulates (vue) — the cleanup removes a function that was never the one added.
     The registry is one the other examples already use; what is new is the way
     the removal misses. A fresh arrow is a different function, so it stays. -->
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

onMounted(() => {
  window.addEventListener('app:signal-15', () => props.onSignal());
});

onUnmounted(() => {
  window.removeEventListener('app:signal-15', () => props.onSignal());
});
</script>

<template><span data-watcher="15" /></template>
