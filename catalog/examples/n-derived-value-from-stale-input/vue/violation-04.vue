<!-- VIOLATION 04 of n-derived-value-from-stale-input (vue) — the result is computed when the component mounts.
     A change to quantity does not reach the computation, so the shown result no
     longer follows from its inputs. -->
<script setup lang="ts">
import { onMounted, ref } from 'vue';

const props = defineProps<{ price: number; quantity: number }>();

const total = ref(0);
onMounted(() => { total.value = props.price * props.quantity; });
</script>

<template><span data-total="04">{{ total }}</span></template>
