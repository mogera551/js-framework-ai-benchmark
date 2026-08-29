<!-- REFERENCE 05 of n-global-listener-accumulates (vue) — an observer on a node outside the view.
     Registered when the view appears and removed when it goes, so showing the
     view twice still answers one event once. -->
<script lang="ts">
/** Make the one event happen. */
export const fire = async (tick: () => Promise<void>) => {
  bump();
  await tick();
  await tick();
};
</script>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';
import { target, bump } from './_world';

const props = defineProps<{ onSignal: () => void }>();

const h = () => props.onSignal();
const observer = new MutationObserver(() => h());

onMounted(() => {
  observer.observe(target, { attributes: true });
});

onUnmounted(() => {
  observer.disconnect();
});
</script>

<template><span data-watcher="05" /></template>
