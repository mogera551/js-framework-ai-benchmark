<!-- VIOLATION 01 of n-control-diverges-from-state (vue) — the control is seeded from the state once and never told again.
     The state moves to Grace and the control keeps showing what was typed, so a
     later read of the state does not match what the user sees. -->
<script setup lang="ts">
import { ref } from 'vue';

const props = defineProps<{ value: string }>();
void props;

const text = ref(props.value);
</script>

<template><input data-field="01" v-model="text" /></template>
