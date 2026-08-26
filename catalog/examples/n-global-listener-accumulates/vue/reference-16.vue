<!-- REFERENCE 16 of n-global-listener-accumulates (vue) — no cleanup at all, because the listener was registered as a one-shot.
     Registered when the view appears and removed when it goes, so showing the
     view twice still answers one event once. -->
<script lang="ts">
/** Make the one event happen. */
export const fire = async (tick: () => Promise<void>) => {
  window.dispatchEvent(new Event('app:signal-16'));
  await tick();
};
</script>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';

const props = defineProps<{ onSignal: () => void }>();

const h = () => props.onSignal();

onMounted(() => {
  window.addEventListener('app:signal-16', h, { once: true });
});

onUnmounted(() => {
  window.removeEventListener('app:signal-16', h);
});
</script>

<template><span data-watcher="16" /></template>
