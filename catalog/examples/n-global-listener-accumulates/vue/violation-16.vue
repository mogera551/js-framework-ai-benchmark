<!-- VIOLATION 16 of n-global-listener-accumulates (vue) — no cleanup at all, because the listener was registered as a one-shot.
     A one-shot listener removes itself when it fires, which is not the same as
     being removed when the view goes. Two visits leave two waiting. -->
<script lang="ts">
/** Make the one event happen. */
export const fire = async (tick: () => Promise<void>) => {
  window.dispatchEvent(new Event('app:signal-16'));
  await tick();
};
</script>

<script setup lang="ts">
import { onMounted } from 'vue';

const props = defineProps<{ onSignal: () => void }>();

onMounted(() => {
  window.addEventListener('app:signal-16', () => props.onSignal(), { once: true });
});
</script>

<template><span data-watcher="16" /></template>
