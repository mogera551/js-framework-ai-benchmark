<!-- VIOLATION 15 of n-stale-response-overwrites-fresh (vue) — each answer is stored under its own query and the view shows whichever arrived last.
     Nothing overwrites anything: both answers are kept, correctly filed. What
     the view picks out of them is arrival order, so the interface settles on
     the earlier request because it answered last. -->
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

const answers = ref<Record<string, string>>({});
const lastArrived = ref('');

watch(() => props.query, (q) => {
  load(q).then((r) => {
    answers.value = { ...answers.value, [q]: r };
    lastArrived.value = q;
  });
}, { immediate: true });
</script>

<template><span data-result="15">{{ answers[lastArrived] ?? '' }}</span></template>
