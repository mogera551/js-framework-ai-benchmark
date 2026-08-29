<!-- VIOLATION 12 of n-subscription-outlives-view (vue) — a composable that starts work and never registers onScopeDispose.
     Started for this part of the interface and never stopped, so its work
     continues after the part is gone. -->
<script lang="ts">
/** Make this variant's mechanism do its work. */
export const trigger = async (sleep: (ms: number) => Promise<void>) => {
  await sleep(25);
};
</script>

<script setup lang="ts">
import { onMounted } from 'vue';
import { startPolling } from './_world';

const props = defineProps<{ onWork: () => void }>();

const work = () => props.onWork();

onMounted(() => {
  startPolling(work);
});

// No onUnmounted, so nothing stops it.
</script>

<template><span data-ticker="12" /></template>
