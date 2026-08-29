<!-- VIOLATION 16 of n-subscription-outlives-view (vue) — an entry left in a registry that a shared pump walks.
     Started for this part of the interface and still running after it is gone. -->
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
import { onMounted } from 'vue';

const props = defineProps<{ onWork: () => void }>();

onMounted(() => {
  pump.add(() => props.onWork());
  // and nothing ever takes it out again
});
</script>

<template><span data-ticker="16" /></template>
