<!-- VIOLATION 09 of n-derived-value-from-stale-input (vue) — the watcher that writes the result runs only once.
     A change to quantity does not reach the computation, so the shown result no
     longer follows from its inputs. -->
<script setup lang="ts">
import { ref, watch } from 'vue';

const props = defineProps<{ price: number; quantity: number }>();

const total = ref(0);
watch(
  () => [props.price, props.quantity],
  () => { total.value = props.price * props.quantity; },
  { immediate: true, once: true },
);
</script>

<template><span data-total="09">{{ total }}</span></template>
