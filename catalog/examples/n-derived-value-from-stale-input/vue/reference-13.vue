<!-- REFERENCE 13 of n-derived-value-from-stale-input (vue) — the inputs are marked raw, so reading them tracks nothing.
     The computation reads its inputs where it uses them, so the shown result
     always follows from them. -->
<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{ price: number; quantity: number }>();

const total = computed(() => props.price * props.quantity);
</script>

<template><span data-total="13">{{ total }}</span></template>
