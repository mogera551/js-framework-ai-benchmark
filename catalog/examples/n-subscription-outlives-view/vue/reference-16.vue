<!-- REFERENCE 16 of n-subscription-outlives-view (vue) — an entry left in a registry that a shared pump walks.
     Started for this part of the interface and stopped with it. -->
<script lang="ts">
/** Everything that wants a turn when the pump runs. */
const pump = new Set<() => void>();

export { pump };

/** Make this variant's mechanism do its work. */
export const trigger = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  void sleep;
  for (const work of [...pump]) work();
  await tick();
};
</script>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';

const props = defineProps<{ onWork: () => void }>();

const work = () => props.onWork();

onMounted(() => { pump.add(work); });
onUnmounted(() => { pump.delete(work); });
</script>

<template><span data-ticker="16" /></template>
