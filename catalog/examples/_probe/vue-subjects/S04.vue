<!-- Candidate 04: a watcher told once: true. -->
<script setup lang="ts">
import { ref, watch } from 'vue';

const source = ref(0);
let fired = 0;
watch(source, () => { fired += 1; }, { once: true });

defineExpose({ bump: () => { source.value += 1; }, count: () => fired });
</script>

<template><span data-out>ready</span></template>
