<!-- Candidate 05: a computed read for its side effect. -->
<script setup lang="ts">
import { computed, ref } from 'vue';

const source = ref(0);
let evaluations = 0;
const derived = computed(() => { evaluations += 1; return source.value % 2; });

defineExpose({
  bump: () => { source.value += 2; void derived.value; },
  count: () => evaluations,
});
</script>

<template><span data-out>{{ derived }}</span></template>
