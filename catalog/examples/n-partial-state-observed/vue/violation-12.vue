<!-- VIOLATION 12 of n-partial-state-observed (vue) — a store outside the component that notifies after each half.
     The pair is committed in two steps, so a reader sees 1:0 — a combination
     that was never intended to exist. -->
<script lang="ts">
/**
 * How this variant has to be stepped through: one pass per entry, waiting that
 * many milliseconds. A single pass would batch a seam shut that the code really
 * has, and report the variant as clean.
 */
export const steps = [0, 0];

type Pair = { a: number; b: number };
const outside = { state: { a: 0, b: 0 } as Pair };
</script>

<script setup lang="ts">
import { ref, nextTick, computed } from 'vue';

const props = defineProps<{ onObserve: (a: number, b: number) => void }>();
const onObserve = props.onObserve;

const seen = ref(outside.state);
const pull = () => { seen.value = { ...outside.state }; };

const shown = computed(() => {
  onObserve(seen.value.a, seen.value.b);
  return `${seen.value.a}:${seen.value.b}`;
});


const advance = () => {
  outside.state.a = 1;
  pull();
  void nextTick(() => { outside.state.b = 1; pull(); });
};
</script>

<template>
  <button data-btn="12" @click="advance">{{ shown }}</button>
</template>
