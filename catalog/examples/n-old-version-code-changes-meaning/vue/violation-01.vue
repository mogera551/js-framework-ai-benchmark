<!-- VIOLATION 01 of n-old-version-code-changes-meaning (vue) — a prop destructured in the setup signature and then used as a value.
     Vue 3.5 rewrites a destructured prop into a live read of props. Under 3.3 it was a plain const taken once, which is what code written then relied on.
     It runs without error under the current version and means something else
     there. The other half of the evidence — that this is not what Vue 3.3 did —
     is measured by _vue33/under-33.test.ts against this same file. -->
<script setup lang="ts">
import { computed } from 'vue';

// Written when destructuring defineProps handed back a value, once.
const { quantity } = defineProps<{ quantity: number }>();
const doubled = computed(() => quantity * 2);
</script>

<template><span data-out>{{ doubled }}</span></template>
