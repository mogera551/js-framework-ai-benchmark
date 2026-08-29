<!-- VIOLATION 11 of n-derived-value-from-stale-input (vue) — the result is rendered once and never again.
     A change to quantity does not reach the computation, so the shown result no
     longer follows from its inputs. -->
<script setup lang="ts">

const props = defineProps<{ price: number; quantity: number }>();
</script>

<template><span data-total="11" v-once>{{ price * quantity }}</span></template>
