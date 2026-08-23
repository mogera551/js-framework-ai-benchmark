<!-- VIOLATION 07 of n-control-diverges-from-state (vue) — the control is inside a subtree told to render once.
     The state moves to Grace and the control keeps showing what was typed, so a
     later read of the state does not match what the user sees. -->
<script setup lang="ts">
import { ref, watch } from 'vue';

const props = defineProps<{ value: string }>();
void props;

const text = ref(props.value);
watch(() => props.value, (next) => { text.value = next; });
</script>

<template><span v-memo="[]"><input data-field="07" v-model="text" /></span></template>
