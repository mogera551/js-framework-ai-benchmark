<!-- VIOLATION 05 of n-subscription-outlives-view (vue) — a mutation observer on a node outside the view.
     Started for this part of the interface and never stopped, so its work
     continues after the part is gone. -->
<script lang="ts">
/** Make this variant's mechanism do its work. */
export const trigger = async (tick: () => Promise<void>) => {
  bump();
  await tick();
  await tick();
};
</script>

<script setup lang="ts">
import { onMounted } from 'vue';
import { target, bump } from './_world';

const props = defineProps<{ onWork: () => void }>();

const work = () => props.onWork();
const observer = new MutationObserver(() => work());

onMounted(() => {
  observer.observe(target, { attributes: true });
});

// No onUnmounted, so nothing stops it.
</script>

<template><span data-ticker="05" /></template>
