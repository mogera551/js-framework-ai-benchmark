<!-- VIOLATION 11 of n-global-listener-accumulates (vue) — a delegated listener on the document body.
     Registered when the view appears and never removed, so showing the view
     twice answers one event twice. -->
<script lang="ts">
/** Make the one event happen. */
export const fire = async (tick: () => Promise<void>) => {
  item.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  await tick();
};
</script>

<script setup lang="ts">
import { onMounted } from 'vue';
import { item } from './_world';

const props = defineProps<{ onSignal: () => void }>();

const h = () => props.onSignal();
const delegated = (e: Event) => {
  if ((e.target as HTMLElement).matches('[data-item]')) h();
};

onMounted(() => {
  document.body.addEventListener('click', delegated);
});

// No onUnmounted, so nothing removes it.
</script>

<template><span data-watcher="11" /></template>
