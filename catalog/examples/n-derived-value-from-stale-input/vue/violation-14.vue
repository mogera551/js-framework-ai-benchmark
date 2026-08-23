<!-- VIOLATION 14 of n-derived-value-from-stale-input (vue) — the result is a default given to a prop that is never passed.
     A change to quantity does not reach the computation, so the shown result no
     longer follows from its inputs. -->
<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{ price: number; quantity: number; total?: number }>(),
  { total: undefined },
);

const computedTotal = computed(() => props.total ?? props.price * props.quantity);
const totalAtSetup = computedTotal.value;
const total = computed(() => totalAtSetup);
</script>

<template><span data-total="14">{{ total }}</span></template>
