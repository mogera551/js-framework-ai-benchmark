<!-- REFERENCE 09 of n-subscription-outlives-view (vue) — a subscription to an emitter outside the view.
     Started for this part of the interface and stopped with it. -->
<script lang="ts">
/** Make this variant's mechanism do its work. */
export const trigger = async (tick: () => Promise<void>) => {
  bus.dispatchEvent(new Event('tick'));
  await tick();
};
</script>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';
import { bus } from './_world';

const props = defineProps<{ onWork: () => void }>();

const work = () => props.onWork();

onMounted(() => {
  bus.addEventListener('tick', work);
});

onUnmounted(() => {
  bus.removeEventListener('tick', work);
});
</script>

<template><span data-ticker="09" /></template>
