<!-- VIOLATION 01 of n-derived-value-from-stale-input (vue) — the computation reads a copy of the input taken at setup.
     A change to quantity does not reach the computation, so the shown result no
     longer follows from its inputs. -->
<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{ price: number; quantity: number }>();

const quantityAtSetup = props.quantity;
const total = computed(() => props.price * quantityAtSetup);
</script>

<template><span data-total="01">{{ total }}</span></template>
