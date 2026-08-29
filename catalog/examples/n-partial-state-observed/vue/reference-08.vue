<!-- REFERENCE 08 of n-partial-state-observed (vue) — the reader runs on every write rather than every render.
     The pair moves in one step, so no reader can land between the two halves. -->
<script lang="ts">
/**
 * How this variant has to be stepped through: one pass per entry, waiting that
 * many milliseconds. A single pass would batch a seam shut that the code really
 * has, and report the variant as clean.
 */
export const steps = [0];
</script>

<script setup lang="ts">
import { ref, watch } from 'vue';

const props = defineProps<{ onObserve: (a: number, b: number) => void }>();
const onObserve = props.onObserve;

const pair = ref({ a: 0, b: 0 });

watch(pair, () => { onObserve(pair.value.a, pair.value.b); }, { flush: 'sync', immediate: true });


const advance = () => {
  pair.value = { a: 1, b: 1 };
};
</script>

<template>
  <button data-btn="08" @click="advance">{{ pair.a }}:{{ pair.b }}</button>
</template>
