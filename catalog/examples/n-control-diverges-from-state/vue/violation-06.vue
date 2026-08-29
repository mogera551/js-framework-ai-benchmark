<!-- VIOLATION 06 of n-control-diverges-from-state (vue) — the sync watches a coarse projection of the state.
     The state moves to Grace and the control keeps showing what was typed, so a
     later read of the state does not match what the user sees. -->
<script setup lang="ts">
import { ref, watch } from 'vue';

const props = defineProps<{ value: string }>();
void props;

const text = ref(props.value);
watch(() => props.value.length > 0, () => { text.value = props.value; });
</script>

<template><input data-field="06" v-model="text" /></template>
