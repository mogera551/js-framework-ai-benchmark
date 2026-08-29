<!-- REFERENCE 06 of n-global-listener-accumulates (vue) — a detached effect scope that keeps watching a shared value.
     Registered when the view appears and removed when it goes, so showing the
     view twice still answers one event once. -->
<script lang="ts">
/** Make the one event happen. */
export const fire = async (tick: () => Promise<void>) => {
  pulse.value += 1;
  await tick();
  await tick();
};
</script>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';
import { effectScope, watch } from 'vue';
import { pulse } from './_world';

const props = defineProps<{ onSignal: () => void }>();

const h = () => props.onSignal();
// Detached, so the component's scope does not collect it and nothing
// stops it when the component goes. Every visit leaves another one running.
const scope = effectScope(true);

onMounted(() => {
  scope.run(() => { watch(pulse, () => h()); });
});

onUnmounted(() => {
  scope.stop();
});
</script>

<template><span data-watcher="06" /></template>
