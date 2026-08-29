<!-- REFERENCE 11 of n-control-diverges-from-state (vue) — a did-mount flag lets the sync run exactly once.
     When the state moves, the control moves with it, so what is on screen and
     what a later read returns are the same thing. -->
<script setup lang="ts">
import { ref, watch } from 'vue';

const props = defineProps<{ value: string }>();
void props;

const text = ref('');
watch(() => props.value, (next) => { text.value = next; }, { immediate: true });
</script>

<template><input data-field="11" v-model="text" /></template>
