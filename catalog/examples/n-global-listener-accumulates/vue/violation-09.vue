<!-- VIOLATION 09 of n-global-listener-accumulates (vue) — an entry pushed onto a registry outside the view.
     Registered when the view appears and never removed, so showing the view
     twice answers one event twice. -->
<script lang="ts">
/** Make the one event happen. */
export const fire = async (tick: () => Promise<void>) => {
  runPlugins();
  await tick();
};
</script>

<script setup lang="ts">
import { onMounted } from 'vue';
import { plugins, runPlugins } from './_world';

const props = defineProps<{ onSignal: () => void }>();

const h = () => props.onSignal();

onMounted(() => {
  plugins.push(h);
});

// No onUnmounted, so nothing removes it.
</script>

<template><span data-watcher="09" /></template>
