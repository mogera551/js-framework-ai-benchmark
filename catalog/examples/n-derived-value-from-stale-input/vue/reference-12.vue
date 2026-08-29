<!-- REFERENCE 12 of n-derived-value-from-stale-input (vue) — the result is kept on a plain object the reactivity never sees.
     The computation reads its inputs where it uses them, so the shown result
     always follows from them. -->
<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{ price: number; quantity: number }>();

const total = computed(() => props.price * props.quantity);
</script>

<template><span data-total="12">{{ total }}</span></template>
