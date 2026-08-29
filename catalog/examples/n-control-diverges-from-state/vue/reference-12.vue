<!-- REFERENCE 12 of n-control-diverges-from-state (vue) — the record holding the control fills a key only when it is absent.
     When the state moves, the control moves with it, so what is on screen and
     what a later read returns are the same thing. -->
<script setup lang="ts">
import { computed, ref, watch } from 'vue';

const props = defineProps<{ value: string }>();
void props;

const store = ref<Record<string, string>>({ field: props.value });
watch(() => props.value, (next) => { store.value = { ...store.value, field: next }; });
const text = computed({
  get: () => store.value.field,
  set: (next: string) => { store.value = { ...store.value, field: next }; },
});
</script>

<template><input data-field="12" v-model="text" /></template>
