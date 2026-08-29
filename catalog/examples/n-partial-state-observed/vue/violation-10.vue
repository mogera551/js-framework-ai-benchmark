<!-- VIOLATION 10 of n-partial-state-observed (vue) — a cascade of watchers walks the pair one step at a time.
     The pair is committed in two steps, so a reader sees 1:0 — a combination
     that was never intended to exist. -->
<script lang="ts">
/**
 * How this variant has to be stepped through: one pass per entry, waiting that
 * many milliseconds. A single pass would batch a seam shut that the code really
 * has, and report the variant as clean.
 */
export const steps = [0];
</script>

<script setup lang="ts">
import { ref, watch, computed } from 'vue';

const props = defineProps<{ onObserve: (a: number, b: number) => void }>();
const onObserve = props.onObserve;

const step = ref(0);
const a = ref(0);
const b = ref(0);

watch(step, () => { if (step.value === 1) a.value = 1; }, { flush: 'post' });
watch(a, () => { if (a.value === 1 && b.value === 0) b.value = 1; }, { flush: 'post' });

const shown = computed(() => {
  onObserve(a.value, b.value);
  return `${a.value}:${b.value}`;
});


const advance = () => {
  step.value = 1;
};
</script>

<template>
  <button data-btn="10" @click="advance">{{ shown }}</button>
</template>
