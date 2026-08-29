<!-- VIOLATION 16 of n-stale-response-overwrites-fresh (vue) — the check guards one of the two places the answer is written, and the view reads the other.
     The check is right and it is on the path it is on. The answer is written to
     two places and only one of them is behind it, so the stale answer reaches
     the screen through the other. -->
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
const mirror = ref('');

watch(() => props.query, (q, _previous, onCleanup) => {
  let current = true;
  onCleanup(() => { current = false; });
  load(q).then((r) => {
    mirror.value = r;                 // written whatever the check says
    if (current) text.value = r;      // and this one is behind it
  });
}, { immediate: true });
void text;
</script>

<template><span data-result="16">{{ mirror }}</span></template>
