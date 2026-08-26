<!-- VIOLATION 16 of n-derived-value-from-stale-input (vue) — the result is worked out afresh every time and painted into the element once.
     A change to quantity does not reach the computation, so the shown result no
     longer follows from its inputs. -->
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';

const props = defineProps<{ price: number; quantity: number }>();

const total = computed(() => props.price * props.quantity);   // right, and stays right

const el = ref<HTMLElement | null>(null);

onMounted(() => {
  if (el.value) el.value.textContent = String(total.value);   // and reaches the screen once
});
</script>

<template><span data-total="16" ref="el" /></template>
