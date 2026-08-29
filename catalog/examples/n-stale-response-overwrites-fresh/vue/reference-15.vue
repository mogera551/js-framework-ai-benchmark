<!-- REFERENCE 15 of n-stale-response-overwrites-fresh (vue) — each answer is stored under its own query and the view shows whichever arrived last.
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

const answers = ref<Record<string, string>>({});

watch(() => props.query, (q) => {
  load(q).then((r) => { answers.value = { ...answers.value, [q]: r }; });
}, { immediate: true });
</script>

<template><span data-result="15">{{ answers[props.query] ?? '' }}</span></template>
