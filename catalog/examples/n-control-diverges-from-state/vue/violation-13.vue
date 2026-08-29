<!-- VIOLATION 13 of n-control-diverges-from-state (vue) — the guard against clobbering an edit never lets the state back in.
     The state moves to Grace and the control keeps showing what was typed, so a
     later read of the state does not match what the user sees. -->
<script setup lang="ts">
import { ref, watch } from 'vue';

const props = defineProps<{ value: string }>();
void props;

const text = ref(props.value);
let previous = props.value;
watch([() => props.value, text], () => {
  if (text.value === previous) text.value = props.value;
  previous = props.value;
});
</script>

<template><input data-field="13" v-model="text" /></template>
