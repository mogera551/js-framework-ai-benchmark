<!-- VIOLATION 05 of n-control-diverges-from-state (vue) — an edited-by-hand flag is raised and never lowered.
     The state moves to Grace and the control keeps showing what was typed, so a
     later read of the state does not match what the user sees. -->
<script setup lang="ts">
import { ref, watch } from 'vue';

const props = defineProps<{ value: string }>();
void props;

const text = ref(props.value);
const edited = ref(false);
watch(() => props.value, (next) => { if (!edited.value) text.value = next; });
const onEdit = () => { edited.value = true; };
</script>

<template><input data-field="05" v-model="text" @input="onEdit" /></template>
