<!-- VIOLATION 04 of n-partial-state-observed (vue) — the second half is written by a watcher on the first.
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

const a = ref(0);
const b = ref(0);

watch(a, () => { if (b.value === 0) b.value = 1; }, { flush: 'post' });

const shown = computed(() => {
  onObserve(a.value, b.value);
  return `${a.value}:${b.value}`;
});


const advance = () => {
  a.value = 1;
};
</script>

<template>
  <button data-btn="04" @click="advance">{{ shown }}</button>
</template>
