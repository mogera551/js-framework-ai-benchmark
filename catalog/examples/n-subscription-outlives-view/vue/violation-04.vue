<!-- VIOLATION 04 of n-subscription-outlives-view (vue) — a listener on the document.
     Started for this part of the interface and never stopped, so its work
     continues after the part is gone. -->
<script lang="ts">
/** Make this variant's mechanism do its work. */
export const trigger = async (tick: () => Promise<void>) => {
  document.dispatchEvent(new Event('world:ping'));
  await tick();
};
</script>

<script setup lang="ts">
import { onMounted } from 'vue';

const props = defineProps<{ onWork: () => void }>();

const work = () => props.onWork();

onMounted(() => {
  document.addEventListener('world:ping', work);
});

// No onUnmounted, so nothing stops it.
</script>

<template><span data-ticker="04" /></template>
