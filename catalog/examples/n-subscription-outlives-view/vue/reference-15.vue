<!-- REFERENCE 15 of n-subscription-outlives-view (vue) — an async iterator the view stops reading but never closes.
     Started for this part of the interface and stopped with it. -->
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
import { onMounted, onUnmounted } from 'vue';

const props = defineProps<{ onWork: () => void }>();

let live = true;

onMounted(() => {
  void (async () => {
    for await (const _ of source()) {
      void _;
      if (!live) break;
      props.onWork();
    }
  })();
});

onUnmounted(() => { live = false; });
</script>

<template><span data-ticker="15" /></template>
