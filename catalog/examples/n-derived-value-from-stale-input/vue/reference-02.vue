<!-- REFERENCE 02 of n-derived-value-from-stale-input (vue) — the props are destructured, so the computation sees a snapshot.
     The computation reads its inputs where it uses them, so the shown result
     always follows from them. -->
<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{ price: number; quantity: number }>();

const total = computed(() => props.price * props.quantity);
</script>

<template><span data-total="02">{{ total }}</span></template>
