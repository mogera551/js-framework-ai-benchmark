<!-- VIOLATION 03 of n-derived-value-from-stale-input (vue) — the result is computed once into a ref.
     A change to quantity does not reach the computation, so the shown result no
     longer follows from its inputs. -->
<script setup lang="ts">
import { ref } from 'vue';

const props = defineProps<{ price: number; quantity: number }>();

const total = ref(props.price * props.quantity);
</script>

<template><span data-total="03">{{ total }}</span></template>
