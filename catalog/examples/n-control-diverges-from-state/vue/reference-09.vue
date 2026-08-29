<!-- REFERENCE 09 of n-control-diverges-from-state (vue) — the sync writes inside a shallow ref, which notifies nothing.
     When the state moves, the control moves with it, so what is on screen and
     what a later read returns are the same thing. -->
<script setup lang="ts">
import { computed, shallowRef, watch } from 'vue';

const props = defineProps<{ value: string }>();
void props;

const state = shallowRef({ text: props.value });
watch(() => props.value, (next) => { state.value = { text: next }; });
const text = computed({
  get: () => state.value.text,
  set: (next: string) => { state.value = { text: next }; },
});
</script>

<template><input data-field="09" v-model="text" /></template>
