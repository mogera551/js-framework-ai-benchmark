<!-- VIOLATION 06 of n-derived-value-from-stale-input (vue) — the source is a shallow ref and only its inner field moves.
     A change to quantity does not reach the computation, so the shown result no
     longer follows from its inputs. -->
<script setup lang="ts">
import { computed, shallowRef, watch } from 'vue';

const props = defineProps<{ price: number; quantity: number }>();

const inputs = shallowRef({ price: props.price, quantity: props.quantity });
// Mutating inside a shallowRef does not notify anything.
watch(() => props.quantity, (q) => { inputs.value.quantity = q; });
const total = computed(() => inputs.value.price * inputs.value.quantity);
</script>

<template><span data-total="06">{{ total }}</span></template>
