<!-- REFERENCE 16 of n-derived-value-from-stale-input (vue) — the result is worked out afresh every time and painted into the element once.
     The computation is told about everything it reads, so the shown result always
     follows from its inputs. -->
<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';

const props = defineProps<{ price: number; quantity: number }>();

const total = computed(() => props.price * props.quantity);

const el = ref<HTMLElement | null>(null);

const paint = (v: number) => { if (el.value) el.value.textContent = String(v); };

onMounted(() => paint(total.value));
watch(total, paint, { flush: 'post' });
</script>

<template><span data-total="16" ref="el" /></template>
