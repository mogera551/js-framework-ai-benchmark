<!-- REFERENCE 14 of n-derived-value-from-stale-input (vue) — the result is a default given to a prop that is never passed.
     The computation reads its inputs where it uses them, so the shown result
     always follows from them. -->
<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{ price: number; quantity: number }>();

const total = computed(() => props.price * props.quantity);
</script>

<template><span data-total="14">{{ total }}</span></template>
