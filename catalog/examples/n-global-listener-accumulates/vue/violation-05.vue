<!-- VIOLATION 05 of n-global-listener-accumulates (vue) — an observer on a node outside the view.
     Registered when the view appears and never removed, so showing the view
     twice answers one event twice. -->
<script lang="ts">
/** Make the one event happen. */
export const fire = async (tick: () => Promise<void>) => {
  bump();
  await tick();
  await tick();
};
</script>

<script setup lang="ts">
import { onMounted } from 'vue';
import { target, bump } from './_world';

const props = defineProps<{ onSignal: () => void }>();

const h = () => props.onSignal();
const observer = new MutationObserver(() => h());

onMounted(() => {
  observer.observe(target, { attributes: true });
});

// No onUnmounted, so nothing removes it.
</script>

<template><span data-watcher="05" /></template>
