<!-- REFERENCE 07 of n-partial-state-observed (vue) — the second half waits for a microtask.
     The pair moves in one step, so no reader can land between the two halves. -->
<script lang="ts">
/**
 * How this variant has to be stepped through: one pass per entry, waiting that
 * many milliseconds. A single pass would batch a seam shut that the code really
 * has, and report the variant as clean.
 */
export const steps = [0, 0];
</script>

<script setup lang="ts">
import { ref, computed } from 'vue';

const props = defineProps<{ onObserve: (a: number, b: number) => void }>();
const onObserve = props.onObserve;

const a = ref(0);
const b = ref(0);

const shown = computed(() => {
  onObserve(a.value, b.value);
  return `${a.value}:${b.value}`;
});


const advance = () => {
  void Promise.resolve().then(() => { a.value = 1; b.value = 1; });
};
</script>

<template>
  <button data-btn="07" @click="advance">{{ shown }}</button>
</template>
