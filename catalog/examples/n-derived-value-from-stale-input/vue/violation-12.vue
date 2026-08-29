<!-- VIOLATION 12 of n-derived-value-from-stale-input (vue) — the result is kept on a plain object the reactivity never sees.
     A change to quantity does not reach the computation, so the shown result no
     longer follows from its inputs. -->
<script setup lang="ts">

const props = defineProps<{ price: number; quantity: number }>();

const box = { total: props.price * props.quantity };
</script>

<template><span data-total="12">{{ box.total }}</span></template>
