<!-- VIOLATION 16 of n-control-diverges-from-state (vue) — the restore that belongs on the cancel path runs on every sync.
     The state moves to Grace and the control keeps showing what was typed, so a
     later read of the state does not match what the user sees. -->
<script setup lang="ts">
import { ref, watch } from 'vue';

const props = defineProps<{ value: string }>();

const text = ref(props.value);
const typed = ref(props.value);

watch(() => props.value, (v) => {
  text.value = v;
  text.value = typed.value;   // meant for the cancel path; run whatever happened
});

const write = (e: Event) => {
  typed.value = (e.target as HTMLInputElement).value;
  text.value = typed.value;
};
</script>

<template><input data-field="16" :value="text" @input="write" /></template>
