<!-- VIOLATION 10 of n-derived-value-from-stale-input (vue) — the computation reads a plain mirror kept up to date for one input.
     A change to quantity does not reach the computation, so the shown result no
     longer follows from its inputs. -->
<script setup lang="ts">
import { computed, watch } from 'vue';

const props = defineProps<{ price: number; quantity: number }>();

const mirror = { price: props.price, quantity: props.quantity };
watch(() => props.price, (p) => { mirror.price = p; });
const total = computed(() => mirror.price * mirror.quantity);
</script>

<template><span data-total="10">{{ total }}</span></template>
