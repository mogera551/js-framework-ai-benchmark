<!-- REFERENCE 12 of n-subscription-outlives-view (vue) — a composable that starts work and never registers onScopeDispose.
     Started for this part of the interface and stopped with it. -->
<script lang="ts">
/** Make this variant's mechanism do its work. */
export const trigger = async (sleep: (ms: number) => Promise<void>) => {
  await sleep(25);
};
</script>

<script setup lang="ts">
import { onMounted } from 'vue';
import { startPollingTidily } from './_world';

const props = defineProps<{ onWork: () => void }>();

const work = () => props.onWork();

onMounted(() => {
  startPollingTidily(work);
});
</script>

<template><span data-ticker="12" /></template>
