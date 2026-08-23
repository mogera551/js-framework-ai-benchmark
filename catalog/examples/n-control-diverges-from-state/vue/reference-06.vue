<!-- REFERENCE 06 of n-control-diverges-from-state (vue) — the sync watches a coarse projection of the state.
     When the state moves, the control moves with it, so what is on screen and
     what a later read returns are the same thing. -->
<script setup lang="ts">
import { ref, watch } from 'vue';

const props = defineProps<{ value: string }>();
void props;

const text = ref(props.value);
watch(() => props.value, (next) => { text.value = next; });
</script>

<template><input data-field="06" v-model="text" /></template>
