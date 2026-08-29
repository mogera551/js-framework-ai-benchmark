<!-- VIOLATION 15 of n-control-diverges-from-state (vue) — the state reaches the control through a container built once at mount.
     The state moves to Grace and the control keeps showing what was typed, so a
     later read of the state does not match what the user sees. -->
<script setup lang="ts">
import { ref, watch } from 'vue';

const props = defineProps<{ value: string }>();

// setup runs once, so the box holds the string the state had then, however
// often the state moves after it. The watch has a source that cannot change.
const box = { value: props.value };

const text = ref(box.value);
watch(() => box.value, (v) => { text.value = v; });
</script>

<template><input data-field="15" v-model="text" /></template>
