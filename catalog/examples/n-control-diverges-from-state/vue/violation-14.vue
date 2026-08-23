<!-- VIOLATION 14 of n-control-diverges-from-state (vue) — the sync is wired to an event that does not happen.
     The state moves to Grace and the control keeps showing what was typed, so a
     later read of the state does not match what the user sees. -->
<script setup lang="ts">
import { ref } from 'vue';

const props = defineProps<{ value: string }>();
void props;

const text = ref(props.value);
const resync = () => { text.value = props.value; };
</script>

<template><input data-field="14" v-model="text" @focus="resync" /></template>
