<!-- A child that finishes the pair when it sees the first half move. The
     parent's own change and the child's reply are two separate commits. -->
<script setup lang="ts">
import { watch } from 'vue';

const props = defineProps<{ a: number; b: number }>();
const emit = defineEmits<{ (e: 'second'): void }>();

watch(() => props.a, () => { if (props.a === 1 && props.b === 0) emit('second'); });
</script>

<template><span /></template>
