<!-- REFERENCE 11 of n-global-listener-accumulates (vue) — a delegated listener on the document body.
     Registered when the view appears and removed when it goes, so showing the
     view twice still answers one event once. -->
<script lang="ts">
/** Make the one event happen. */
export const fire = async (tick: () => Promise<void>) => {
  item.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  await tick();
};
</script>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';
import { item } from './_world';

const props = defineProps<{ onSignal: () => void }>();

const h = () => props.onSignal();
const delegated = (e: Event) => {
  if ((e.target as HTMLElement).matches('[data-item]')) h();
};

onMounted(() => {
  document.body.addEventListener('click', delegated);
});

onUnmounted(() => {
  document.body.removeEventListener('click', delegated);
});
</script>

<template><span data-watcher="11" /></template>
