<!-- REFERENCE 13 of n-stale-response-overwrites-fresh (vue) — the check validates the answer instead of its currency.
     The check is made on the path the write actually takes, at the moment the
     answer arrives, so the interface settles on the most recently requested. -->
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
  load(q).then((r) => { if (r.length > 0 && current) text.value = r; });
}, { immediate: true });
</script>

<template><span data-result="13">{{ text }}</span></template>
