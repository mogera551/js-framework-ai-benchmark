<!-- REFERENCE 08 of n-stale-response-overwrites-fresh (vue) — the write goes through a box nothing empties.
     The check is made on the path the write actually takes, at the moment the
     answer arrives, so the interface settles on the most recently requested. -->
<script lang="ts">
/** Let this variant's write path finish before the next answer is given. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};

type Box = { write: ((r: string) => void) | null };
</script>

<script setup lang="ts">
import { ref, watch } from 'vue';

const props = defineProps<{ query: string; load: (q: string) => Promise<string> }>();
const { load } = props;

const text = ref('');

watch(() => props.query, (q, _previous, onCleanup) => {
  const box: Box = { write: (r) => { text.value = r; } };
  onCleanup(() => { box.write = null; });
  load(q).then((r) => { box.write?.(r); });
}, { immediate: true });
</script>

<template><span data-result="08">{{ text }}</span></template>
