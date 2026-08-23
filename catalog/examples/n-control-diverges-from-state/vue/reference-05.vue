<!-- REFERENCE 05 of n-control-diverges-from-state (vue) — an edited-by-hand flag is raised and never lowered.
     When the state moves, the control moves with it, so what is on screen and
     what a later read returns are the same thing. -->
<script setup lang="ts">
import { ref, watch } from 'vue';

const props = defineProps<{ value: string }>();
void props;

const text = ref(props.value);
const edited = ref(false);
watch(() => props.value, (next) => { edited.value = false; text.value = next; });
const onEdit = () => { edited.value = true; };
</script>

<template><input data-field="05" v-model="text" @input="onEdit" /></template>
