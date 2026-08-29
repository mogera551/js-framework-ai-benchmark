<!-- REFERENCE 03 of n-global-listener-accumulates (vue) — a subscription to an emitter outside the view.
     Registered when the view appears and removed when it goes, so showing the
     view twice still answers one event once. -->
<script lang="ts">
/** Make the one event happen. */
export const fire = async (tick: () => Promise<void>) => {
  bus.dispatchEvent(new Event('signal'));
  await tick();
};
</script>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';
import { bus } from './_world';

const props = defineProps<{ onSignal: () => void }>();

const h = () => props.onSignal();

onMounted(() => {
  bus.addEventListener('signal', h);
});

onUnmounted(() => {
  bus.removeEventListener('signal', h);
});
</script>

<template><span data-watcher="03" /></template>
