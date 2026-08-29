<!-- VIOLATION 03 of n-control-diverges-from-state (vue) — the sync only happens while the control is empty.
     The state moves to Grace and the control keeps showing what was typed, so a
     later read of the state does not match what the user sees. -->
<script setup lang="ts">
import { ref, watch } from 'vue';

const props = defineProps<{ value: string }>();
void props;

const text = ref('');
watch(() => props.value, (next) => { if (!text.value) text.value = next; }, { immediate: true });
</script>

<template><input data-field="03" v-model="text" /></template>
