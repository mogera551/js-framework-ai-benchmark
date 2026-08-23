<!-- VIOLATION 08 of n-control-diverges-from-state (vue) — the sync updates a box nobody shows.
     The state moves to Grace and the control keeps showing what was typed, so a
     later read of the state does not match what the user sees. -->
<script setup lang="ts">
import { ref, watch } from 'vue';

const props = defineProps<{ value: string }>();
void props;

const mirror = ref(props.value);
const text = ref(mirror.value);
watch(() => props.value, (next) => { mirror.value = next; });
</script>

<template><input data-field="08" v-model="text" /></template>
