<!-- VIOLATION 09 of n-partial-state-observed (vue) — the halves are kept in different places and only one is reactive.
     The pair is committed in two steps, so a reader sees 1:0 — a combination
     that was never intended to exist. -->
<script lang="ts">
/**
 * How this variant has to be stepped through: one pass per entry, waiting that
 * many milliseconds. A single pass would batch a seam shut that the code really
 * has, and report the variant as clean.
 */
export const steps = [0, 0];
</script>

<script setup lang="ts">
import { ref, nextTick, computed } from 'vue';

const props = defineProps<{ onObserve: (a: number, b: number) => void }>();
const onObserve = props.onObserve;

const a = ref(0);
const plain = { b: 0 };
const bump = ref(0);

const shown = computed(() => {
  onObserve(a.value, (bump.value, plain.b));
  return `${a.value}:${(bump.value, plain.b)}`;
});


const advance = () => {
  a.value = 1;
  void nextTick(() => { plain.b = 1; bump.value += 1; });
};
</script>

<template>
  <button data-btn="09" @click="advance">{{ shown }}</button>
</template>
