<!-- VIOLATION 09 of n-subscription-outlives-view (vue) — a subscription to an emitter outside the view.
     Started for this part of the interface and never stopped, so its work
     continues after the part is gone. -->
<script lang="ts">
/** Make this variant's mechanism do its work. */
export const trigger = async (tick: () => Promise<void>) => {
  bus.dispatchEvent(new Event('tick'));
  await tick();
};
</script>

<script setup lang="ts">
import { onMounted } from 'vue';
import { bus } from './_world';

const props = defineProps<{ onWork: () => void }>();

const work = () => props.onWork();

onMounted(() => {
  bus.addEventListener('tick', work);
});

// No onUnmounted, so nothing stops it.
</script>

<template><span data-ticker="09" /></template>
