<!-- VIOLATION 07 of n-stale-response-overwrites-fresh (vue) — the old request is aborted and the write never consults the signal.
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
  const controller = new AbortController();
  onCleanup(() => { controller.abort(); });
  load(q).then((r) => { text.value = r; });
}, { immediate: true });
</script>

<template><span data-result="07">{{ text }}</span></template>
