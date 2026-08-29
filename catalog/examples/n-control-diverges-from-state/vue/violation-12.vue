<!-- VIOLATION 12 of n-control-diverges-from-state (vue) — the record holding the control fills a key only when it is absent.
     The state moves to Grace and the control keeps showing what was typed, so a
     later read of the state does not match what the user sees. -->
<script setup lang="ts">
import { computed, ref, watch } from 'vue';

const props = defineProps<{ value: string }>();
void props;

const store = ref<Record<string, string>>({ field: props.value });
watch(() => props.value, (next) => {
  if (!('field' in store.value)) store.value = { ...store.value, field: next };
});
const text = computed({
  get: () => store.value.field,
  set: (next: string) => { store.value = { ...store.value, field: next }; },
});
</script>

<template><input data-field="12" v-model="text" /></template>
