<!-- VIOLATION 01 of n-subscription-outlives-view (vue) — a repeating timer.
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

const props = defineProps<{ onWork: () => void }>();

const work = () => props.onWork();
let id = 0;

onMounted(() => {
  id = setInterval(work, 5) as unknown as number;
});

// No onUnmounted, so nothing stops it.
</script>

<template><span data-ticker="01" /></template>
