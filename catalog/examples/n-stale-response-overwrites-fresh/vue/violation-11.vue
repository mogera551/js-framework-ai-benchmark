<!-- VIOLATION 11 of n-stale-response-overwrites-fresh (vue) — each request debounces against its own timer, so both fire.
     The slow answer to the earlier question lands after the fast answer to the
     later one and replaces it, so the interface settles on data nobody asked for. -->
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
  let timer = 0;
  load(q).then((r) => {
    clearTimeout(timer);
    timer = setTimeout(() => { text.value = r; }, 5) as unknown as number;
  });
}, { immediate: true });
</script>

<template><span data-result="11">{{ text }}</span></template>
