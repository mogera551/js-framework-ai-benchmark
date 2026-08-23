<!-- Candidate 02: a watcher on a computed whose value does not change. -->
<script setup lang="ts">
import { computed, ref, watch } from 'vue';

const source = ref(0);
const parity = computed(() => source.value % 2);
let fired = 0;
watch(parity, () => { fired += 1; });

defineExpose({ bump: () => { source.value += 2; }, count: () => fired });
</script>

<template><span data-out>ready</span></template>
