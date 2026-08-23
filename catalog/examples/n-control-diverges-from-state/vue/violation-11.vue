<!-- VIOLATION 11 of n-control-diverges-from-state (vue) — a did-mount flag lets the sync run exactly once.
     The state moves to Grace and the control keeps showing what was typed, so a
     later read of the state does not match what the user sees. -->
<script setup lang="ts">
import { ref, watch } from 'vue';

const props = defineProps<{ value: string }>();
void props;

const text = ref('');
let synced = false;
watch(() => props.value, (next) => {
  if (!synced) { synced = true; text.value = next; }
}, { immediate: true });
</script>

<template><input data-field="11" v-model="text" /></template>
