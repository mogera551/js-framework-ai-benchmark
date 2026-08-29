<!-- REFERENCE 09 of n-global-listener-accumulates (vue) — an entry pushed onto a registry outside the view.
     Registered when the view appears and removed when it goes, so showing the
     view twice still answers one event once. -->
<script lang="ts">
/** Make the one event happen. */
export const fire = async (tick: () => Promise<void>) => {
  runPlugins();
  await tick();
};
</script>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';
import { plugins, runPlugins } from './_world';

const props = defineProps<{ onSignal: () => void }>();

const h = () => props.onSignal();

onMounted(() => {
  plugins.push(h);
});

onUnmounted(() => {
  plugins.splice(plugins.indexOf(h), 1);
});
</script>

<template><span data-watcher="09" /></template>
