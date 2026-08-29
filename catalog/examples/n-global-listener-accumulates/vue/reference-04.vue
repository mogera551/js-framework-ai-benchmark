<!-- REFERENCE 04 of n-global-listener-accumulates (vue) — a store subscription whose unsubscribe is discarded.
     Registered when the view appears and removed when it goes, so showing the
     view twice still answers one event once. -->
<script lang="ts">
/** Make the one event happen. */
export const fire = async (tick: () => Promise<void>) => {
  store.emit();
  await tick();
};
</script>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';
import { store } from './_world';

const props = defineProps<{ onSignal: () => void }>();

const h = () => props.onSignal();
let off = () => {};

onMounted(() => {
  off = store.subscribe(h);
});

onUnmounted(() => {
  off();
});
</script>

<template><span data-watcher="04" /></template>
