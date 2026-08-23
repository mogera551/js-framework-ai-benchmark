<!-- REFERENCE 05 of n-subscription-outlives-view (vue) — a mutation observer on a node outside the view.
     Started for this part of the interface and stopped with it. -->
<script lang="ts">
/** Make this variant's mechanism do its work. */
export const trigger = async (tick: () => Promise<void>) => {
  bump();
  await tick();
  await tick();
};
</script>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';
import { target, bump } from './_world';

const props = defineProps<{ onWork: () => void }>();

const work = () => props.onWork();
const observer = new MutationObserver(() => work());

onMounted(() => {
  observer.observe(target, { attributes: true });
});

onUnmounted(() => {
  observer.disconnect();
});
</script>

<template><span data-ticker="05" /></template>
