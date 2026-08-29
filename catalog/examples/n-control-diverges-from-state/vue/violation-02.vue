<!-- VIOLATION 02 of n-control-diverges-from-state (vue) — the watcher that syncs it runs only once.
     The state moves to Grace and the control keeps showing what was typed, so a
     later read of the state does not match what the user sees. -->
<script setup lang="ts">
import { ref, watch } from 'vue';

const props = defineProps<{ value: string }>();
void props;

const text = ref(props.value);
watch(() => props.value, (next) => { text.value = next; }, { immediate: true, once: true });
</script>

<template><input data-field="02" v-model="text" /></template>
