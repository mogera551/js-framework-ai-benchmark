<!-- REFERENCE 01 of n-old-version-code-changes-meaning (vue) — a prop destructured in the setup signature and then used as a value.
     The same job done in a way neither version treats specially, so it reads
     the same under both. -->
<script setup lang="ts">
import { computed } from 'vue';

// Read through props where it is used, which means the same under either
// version.
const props = defineProps<{ quantity: number }>();
const doubled = computed(() => props.quantity * 2);
</script>

<template><span data-out>{{ doubled }}</span></template>
