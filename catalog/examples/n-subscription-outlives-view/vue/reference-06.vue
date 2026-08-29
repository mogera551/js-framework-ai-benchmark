<!-- REFERENCE 06 of n-subscription-outlives-view (vue) — a cleanup that removes a different function than the one registered.
     Started for this part of the interface and stopped with it. -->
<script lang="ts">
/** Make this variant's mechanism do its work. */
export const trigger = async (tick: () => Promise<void>) => {
  window.dispatchEvent(new Event('world:ping'));
  await tick();
};
</script>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';

const props = defineProps<{ onWork: () => void }>();

const work = () => props.onWork();

onMounted(() => {
  window.addEventListener('world:ping', work);
});

onUnmounted(() => {
  window.removeEventListener('world:ping', work);
});
</script>

<template><span data-ticker="06" /></template>
