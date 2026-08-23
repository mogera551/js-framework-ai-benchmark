<!-- VIOLATION 07 of n-derived-value-from-stale-input (vue) — the computation is captured in a closure made at setup.
     A change to quantity does not reach the computation, so the shown result no
     longer follows from its inputs. -->
<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{ price: number; quantity: number }>();

const compute = ((p: number, q: number) => () => p * q)(props.price, props.quantity);
const total = computed(() => compute());
</script>

<template><span data-total="07">{{ total }}</span></template>
