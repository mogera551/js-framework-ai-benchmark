<!-- VIOLATION 14 of n-subscription-outlives-view (vue) — an effect scope created detached from the component.
     Started for this part of the interface and never stopped, so its work
     continues after the part is gone. -->
<script lang="ts">
/** Make this variant's mechanism do its work. */
export const trigger = async (tick: () => Promise<void>) => {
  pulse.value += 1;
  await tick();
};
</script>

<script setup lang="ts">
import { onMounted, watchEffect } from 'vue';
import { effectScope } from 'vue';
import { pulse } from './_world';

const props = defineProps<{ onWork: () => void }>();

const work = () => props.onWork();
// effectScope(true) is detached: it is deliberately NOT collected by the
// component's scope, so nothing tears it down when the component goes.
const scope = effectScope(true);

onMounted(() => {
  scope.run(() => {
    watchEffect(() => { if (pulse.value > 0) work(); });
  });
});

// No onUnmounted, so nothing stops it.
</script>

<template><span data-ticker="14" /></template>
