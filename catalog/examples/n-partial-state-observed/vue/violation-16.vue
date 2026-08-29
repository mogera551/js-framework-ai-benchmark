<!-- VIOLATION 16 of n-partial-state-observed (vue) — the second half is written by an observer watching the DOM the first half changed.
     A reader that looks between the two writes sees a combination the pair was
     never meant to be in. -->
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

// The pair is kept together by watching the screen rather than by writing both
// halves at once, and what the screen reports arrives after the update that
// reported the first half.
let obs: MutationObserver | null = null;

onMounted(() => {
  if (!el.value) return;
  obs = new MutationObserver(() => { b.value = 1; });
  obs.observe(el.value, { childList: true, characterData: true, subtree: true });
});
onUnmounted(() => { obs?.disconnect(); });

const advance = () => { a.value = 1; };
</script>

<template>
  <button data-btn="16" ref="el" @click="advance">{{ shown }}</button>
</template>
