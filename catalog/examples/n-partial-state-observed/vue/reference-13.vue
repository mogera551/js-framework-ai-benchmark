<!-- REFERENCE 13 of n-partial-state-observed (vue) — the two halves live in two separate stores.
     The pair moves in one step, so no reader can land between the two halves. -->
<script lang="ts">
/**
 * How this variant has to be stepped through: one pass per entry, waiting that
 * many milliseconds. A single pass would batch a seam shut that the code really
 * has, and report the variant as clean.
 */
export const steps = [0, 0];

const storeA = { value: 0 };
const storeB = { value: 0 };
</script>

<script setup lang="ts">
import { ref, nextTick, computed } from 'vue';

const props = defineProps<{ onObserve: (a: number, b: number) => void }>();
const onObserve = props.onObserve;

const a = ref(storeA.value);
const b = ref(storeB.value);

const shown = computed(() => {
  onObserve(a.value, b.value);
  return `${a.value}:${b.value}`;
});


const advance = () => {
  storeA.value = 1;
  storeB.value = 1;
  a.value = storeA.value;
  b.value = storeB.value;
};
</script>

<template>
  <button data-btn="13" @click="advance">{{ shown }}</button>
</template>
