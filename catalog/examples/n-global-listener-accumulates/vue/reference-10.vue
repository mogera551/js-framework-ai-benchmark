<!-- REFERENCE 10 of n-global-listener-accumulates (vue) — a keyed registry entry under a key that is fresh each visit.
     Registered when the view appears and removed when it goes, so showing the
     view twice still answers one event once. -->
<script lang="ts">
/** Make the one event happen. */
export const fire = async (tick: () => Promise<void>) => {
  runNamed();
  await tick();
};
</script>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';
import { named, runNamed, freshKey } from './_world';

const props = defineProps<{ onSignal: () => void }>();

const h = () => props.onSignal();
const key = freshKey();

onMounted(() => {
  named.set(key, h);
});

onUnmounted(() => {
  named.delete(key);
});
</script>

<template><span data-watcher="10" /></template>
