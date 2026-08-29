<!-- REFERENCE 13 of n-subscription-outlives-view (vue) — a store subscription whose unsubscribe is discarded.
     Started for this part of the interface and stopped with it. -->
<script lang="ts">
/** Make this variant's mechanism do its work. */
export const trigger = async (tick: () => Promise<void>) => {
  store.emit();
  await tick();
};
</script>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';
import { store } from './_world';

const props = defineProps<{ onWork: () => void }>();

const work = () => props.onWork();
let off = () => {};

onMounted(() => {
  off = store.subscribe(work);
});

onUnmounted(() => {
  off();
});
</script>

<template><span data-ticker="13" /></template>
