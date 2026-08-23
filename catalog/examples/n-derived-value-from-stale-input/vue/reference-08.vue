<!-- REFERENCE 08 of n-derived-value-from-stale-input (vue) — a watcher writes the result and its source list omits one input.
     The computation reads its inputs where it uses them, so the shown result
     always follows from them. -->
<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{ price: number; quantity: number }>();

const total = computed(() => props.price * props.quantity);
</script>

<template><span data-total="08">{{ total }}</span></template>
