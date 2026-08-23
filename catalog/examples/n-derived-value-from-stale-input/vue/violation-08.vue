<!-- VIOLATION 08 of n-derived-value-from-stale-input (vue) — a watcher writes the result and its source list omits one input.
     A change to quantity does not reach the computation, so the shown result no
     longer follows from its inputs. -->
<script setup lang="ts">
import { ref, watch } from 'vue';

const props = defineProps<{ price: number; quantity: number }>();

const total = ref(props.price * props.quantity);
watch(() => props.price, () => { total.value = props.price * props.quantity; });
</script>

<template><span data-total="08">{{ total }}</span></template>
