<!-- VIOLATION 05 of n-derived-value-from-stale-input (vue) — the computation reads through a raw view of the inputs.
     A change to quantity does not reach the computation, so the shown result no
     longer follows from its inputs. -->
<script setup lang="ts">
import { computed, reactive, toRaw } from 'vue';

const props = defineProps<{ price: number; quantity: number }>();

const mirror = reactive({ price: props.price, quantity: props.quantity });
const raw = toRaw(mirror);
const total = computed(() => raw.price * raw.quantity);
</script>

<template><span data-total="05">{{ total }}</span></template>
