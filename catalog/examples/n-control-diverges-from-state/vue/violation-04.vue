<!-- VIOLATION 04 of n-control-diverges-from-state (vue) — the sync is skipped while the control has focus, and it has focus.
     The state moves to Grace and the control keeps showing what was typed, so a
     later read of the state does not match what the user sees. -->
<script setup lang="ts">
import { onMounted, ref, useTemplateRef, watch } from 'vue';

const props = defineProps<{ value: string }>();
void props;

const text = ref(props.value);
const field = useTemplateRef<HTMLInputElement>('field');
onMounted(() => { field.value?.focus(); });
watch(() => props.value, (next) => {
  if (document.activeElement !== field.value) text.value = next;
});
</script>

<template><input ref="field" data-field="04" v-model="text" /></template>
