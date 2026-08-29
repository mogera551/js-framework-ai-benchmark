<!-- REFERENCE 16 of n-partial-state-observed (vue) — the second half is written by an observer watching the DOM the first half changed.
     The pair moves in one step, so no reader can land between the two halves. -->
<script lang="ts">
/** One pass per entry, waiting that many milliseconds. */
export const steps = [0, 0];
</script>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';

const props = defineProps<{ onObserve: (a: number, b: number) => void }>();
const onObserve = props.onObserve;

const a = ref(0);
const b = ref(0);
const el = ref<HTMLElement | null>(null);

const shown = computed(() => {
  onObserve(a.value, b.value);
  return `${a.value}:${b.value}`;
});

let obs: MutationObserver | null = null;

onMounted(() => {
  if (!el.value) return;
  obs = new MutationObserver(() => {});
  obs.observe(el.value, { childList: true, characterData: true, subtree: true });
});
onUnmounted(() => { obs?.disconnect(); });

const advance = () => { a.value = 1; b.value = 1; };
</script>

<template>
  <button data-btn="16" ref="el" @click="advance">{{ shown }}</button>
</template>
