<!-- REFERENCE 10 of n-control-diverges-from-state (vue) — the control is filled imperatively on the first render only.
     When the state moves, the control moves with it, so what is on screen and
     what a later read returns are the same thing. -->
<script setup lang="ts">
import { onMounted, useTemplateRef, watch } from 'vue';

const props = defineProps<{ value: string }>();
void props;

const field = useTemplateRef<HTMLInputElement>('field');
onMounted(() => { if (field.value) field.value.value = props.value; });
watch(() => props.value, (next) => { if (field.value) field.value.value = next; });
</script>

<template><input ref="field" data-field="10" /></template>
