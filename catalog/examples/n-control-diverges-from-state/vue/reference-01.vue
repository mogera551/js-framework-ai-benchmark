<!-- REFERENCE 01 of n-control-diverges-from-state (vue) — the control is seeded from the state once and never told again.
     When the state moves, the control moves with it, so what is on screen and
     what a later read returns are the same thing. -->
<script setup lang="ts">
import { ref, watch } from 'vue';

const props = defineProps<{ value: string }>();
void props;

const text = ref(props.value);
watch(() => props.value, (next) => { text.value = next; });
</script>

<template><input data-field="01" v-model="text" /></template>
