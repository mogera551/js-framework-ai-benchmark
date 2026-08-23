<!-- Candidate 01: props destructured in the setup signature. -->
<script setup lang="ts">
import { computed } from 'vue';

const { quantity } = defineProps<{ quantity: number }>();
const doubled = computed(() => quantity * 2);
</script>

<template><span data-out>{{ doubled }}</span></template>
