<!-- VIOLATION 10 of n-control-diverges-from-state (vue) — the control is filled imperatively on the first render only.
     The state moves to Grace and the control keeps showing what was typed, so a
     later read of the state does not match what the user sees. -->
<script setup lang="ts">
import { onMounted, useTemplateRef } from 'vue';

const props = defineProps<{ value: string }>();
void props;

const field = useTemplateRef<HTMLInputElement>('field');
onMounted(() => { if (field.value) field.value.value = props.value; });
</script>

<template><input ref="field" data-field="10" /></template>
