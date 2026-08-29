<!-- REFERENCE 08 of n-control-diverges-from-state (vue) — the sync updates a box nobody shows.
     When the state moves, the control moves with it, so what is on screen and
     what a later read returns are the same thing. -->
<script setup lang="ts">
import { ref, watch } from 'vue';

const props = defineProps<{ value: string }>();
void props;

const mirror = ref(props.value);
const text = ref(mirror.value);
watch(() => props.value, (next) => { mirror.value = next; text.value = next; });
</script>

<template><input data-field="08" v-model="text" /></template>
