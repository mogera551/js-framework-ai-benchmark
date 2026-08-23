<!-- REFERENCE 11 of n-partial-state-observed (vue) — a store whose second change is deferred to a timer.
     The pair moves in one step, so no reader can land between the two halves. -->
<script lang="ts">
/**
 * How this variant has to be stepped through: one pass per entry, waiting that
 * many milliseconds. A single pass would batch a seam shut that the code really
 * has, and report the variant as clean.
 */
export const steps = [30];
</script>

<script setup lang="ts">
import { ref, computed } from 'vue';

const props = defineProps<{ onObserve: (a: number, b: number) => void }>();
const onObserve = props.onObserve;

const pair = ref({ a: 0, b: 0 });

const shown = computed(() => {
  onObserve(pair.value.a, pair.value.b);
  return `${pair.value.a}:${pair.value.b}`;
});


const advance = () => {
  setTimeout(() => { pair.value = { a: 1, b: 1 }; }, 10);
};
</script>

<template>
  <button data-btn="11" @click="advance">{{ shown }}</button>
</template>
