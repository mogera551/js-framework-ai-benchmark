<!-- VIOLATION 13 of n-derived-value-from-stale-input (vue) — the inputs are marked raw, so reading them tracks nothing.
     A change to quantity does not reach the computation, so the shown result no
     longer follows from its inputs. -->
<script setup lang="ts">
import { computed, markRaw, ref } from 'vue';

const props = defineProps<{ price: number; quantity: number }>();

const inputs = ref(markRaw({ price: props.price, quantity: props.quantity }));
const total = computed(() => inputs.value.price * inputs.value.quantity);
</script>

<template><span data-total="13">{{ total }}</span></template>
