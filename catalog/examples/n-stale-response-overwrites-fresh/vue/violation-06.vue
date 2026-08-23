<!-- VIOLATION 06 of n-stale-response-overwrites-fresh (vue) — the check is made when the request is sent, not when the answer arrives.
     The slow answer to the earlier question lands after the fast answer to the
     later one and replaces it, so the interface settles on data nobody asked for. -->
<script lang="ts">
/** Let this variant's write path finish before the next answer is given. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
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
  const stillHere = current;
  load(q).then((r) => { if (stillHere) text.value = r; });
}, { immediate: true });
</script>

<template><span data-result="06">{{ text }}</span></template>
