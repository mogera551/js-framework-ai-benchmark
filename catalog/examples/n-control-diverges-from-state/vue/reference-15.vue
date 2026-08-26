<!-- REFERENCE 15 of n-control-diverges-from-state (vue) — the state reaches the control through a container built once at mount.
     When the state moves, the control moves with it, so what is on screen and
     what a later read returns are the same thing. -->
<script setup lang="ts">
import { computed, ref, watch } from 'vue';

const props = defineProps<{ value: string }>();

const box = computed(() => ({ value: props.value }));

const text = ref(box.value.value);
watch(() => box.value.value, (v) => { text.value = v; });
</script>

<template><input data-field="15" v-model="text" /></template>
