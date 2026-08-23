<!-- VIOLATION 13 of n-subscription-outlives-view (vue) — a store subscription whose unsubscribe is discarded.
     Started for this part of the interface and never stopped, so its work
     continues after the part is gone. -->
<script lang="ts">
/** Make this variant's mechanism do its work. */
export const trigger = async (tick: () => Promise<void>) => {
  store.emit();
  await tick();
};
</script>

<script setup lang="ts">
import { onMounted } from 'vue';
import { store } from './_world';

const props = defineProps<{ onWork: () => void }>();

const work = () => props.onWork();

onMounted(() => {
  store.subscribe(work);
});

// No onUnmounted, so nothing stops it.
</script>

<template><span data-ticker="13" /></template>
