<!-- REFERENCE 02 of n-stale-response-overwrites-fresh (vue) — the answer passes through a timer, and nothing is checked inside it.
     The check is made on the path the write actually takes, at the moment the
     answer arrives, so the interface settles on the most recently requested. -->
<script lang="ts">
/** Let this variant's write path finish before the next answer is given. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await sleep(25);
  await tick();
};
</script>

<script setup lang="ts">
import { ref, watch } from 'vue';

const props = defineProps<{ query: string; load: (q: string) => Promise<string> }>();
const { load } = props;

const text = ref('');

watch(() => props.query, (q, _previous, onCleanup) => {
  let current = true;
  onCleanup(() => { current = false; });
  load(q).then((r) => { setTimeout(() => { if (current) text.value = r; }, 5); });
}, { immediate: true });
</script>

<template><span data-result="02">{{ text }}</span></template>
