<!-- VIOLATION 10 of n-global-listener-accumulates (vue) — a keyed registry entry under a key that is fresh each visit.
     Registered when the view appears and never removed, so showing the view
     twice answers one event twice. -->
<script lang="ts">
/** Make the one event happen. */
export const fire = async (tick: () => Promise<void>) => {
  runNamed();
  await tick();
};
</script>

<script setup lang="ts">
import { onMounted } from 'vue';
import { named, runNamed, freshKey } from './_world';

const props = defineProps<{ onSignal: () => void }>();

const h = () => props.onSignal();

onMounted(() => {
  named.set(freshKey(), h);
});

// No onUnmounted, so nothing removes it.
</script>

<template><span data-watcher="10" /></template>
