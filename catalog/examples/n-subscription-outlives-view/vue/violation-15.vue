<!-- VIOLATION 15 of n-subscription-outlives-view (vue) — an async iterator the view stops reading but never closes.
     Started for this part of the interface and still running after it is gone. -->
<script lang="ts">
let notify: (() => void) | null = null;

/** Yields once each time the world says so. */
async function* source(): AsyncGenerator<string> {
  for (;;) {
    await new Promise<void>((r) => { notify = r; });
    yield 'tick';
  }
}

export { source };

/** Make this variant's mechanism do its work. */
export const trigger = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  void sleep;
  notify?.();
  await tick();
  await tick();
};
</script>

<script setup lang="ts">
import { onMounted } from 'vue';

const props = defineProps<{ onWork: () => void }>();

onMounted(() => {
  void (async () => {
    for await (const _ of source()) { void _; props.onWork(); }
  })();
  // and nothing ever stops the loop reading it
});
</script>

<template><span data-ticker="15" /></template>
