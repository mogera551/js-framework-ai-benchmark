<!-- REFERENCE 16 of n-control-diverges-from-state (vue) — the restore that belongs on the cancel path runs on every sync.
     When the state moves, the control moves with it, so what is on screen and
     what a later read returns are the same thing. -->
<script setup lang="ts">
import { ref, watch } from 'vue';

const props = defineProps<{ value: string }>();

const text = ref(props.value);
const typed = ref(props.value);
const cancelled = ref(false);

watch(() => props.value, (v) => {
  text.value = v;
  if (cancelled.value) text.value = typed.value;
});

const write = (e: Event) => {
  typed.value = (e.target as HTMLInputElement).value;
  text.value = typed.value;
};
</script>

<template>
  <input data-field="16" :value="text" @input="write" @keydown.esc="cancelled = true" />
</template>
