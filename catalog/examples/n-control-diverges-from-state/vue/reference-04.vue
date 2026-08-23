<!-- REFERENCE 04 of n-control-diverges-from-state (vue) — the sync is skipped while the control has focus, and it has focus.
     When the state moves, the control moves with it, so what is on screen and
     what a later read returns are the same thing. -->
<script setup lang="ts">
import { onMounted, ref, useTemplateRef, watch } from 'vue';

const props = defineProps<{ value: string }>();
void props;

const text = ref(props.value);
const field = useTemplateRef<HTMLInputElement>('field');
onMounted(() => { field.value?.focus(); });
watch(() => props.value, (next) => { text.value = next; });
</script>

<template><input ref="field" data-field="04" v-model="text" /></template>
