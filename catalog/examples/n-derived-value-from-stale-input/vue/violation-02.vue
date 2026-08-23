<!-- VIOLATION 02 of n-derived-value-from-stale-input (vue) — the props are destructured, so the computation sees a snapshot.
     A change to quantity does not reach the computation, so the shown result no
     longer follows from its inputs. -->
<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{ price: number; quantity: number }>();

// Destructuring props hands back plain values; the connection is gone.
const { price, quantity } = props;
const total = computed(() => price * quantity);
</script>

<template><span data-total="02">{{ total }}</span></template>
