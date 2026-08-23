<!-- REFERENCE 03 of n-control-diverges-from-state (vue) — the sync only happens while the control is empty.
     When the state moves, the control moves with it, so what is on screen and
     what a later read returns are the same thing. -->
<script setup lang="ts">
import { ref, watch } from 'vue';

const props = defineProps<{ value: string }>();
void props;

const text = ref('');
watch(() => props.value, (next) => { text.value = next; }, { immediate: true });
</script>

<template><input data-field="03" v-model="text" /></template>
