<!-- Candidate 03: a watcher told deep: 1. -->
<script setup lang="ts">
import { reactive, watch } from 'vue';

const state = reactive({ inner: { deeper: { value: 0 } } });
let fired = 0;
watch(state, () => { fired += 1; }, { deep: 1 });

defineExpose({ bump: () => { state.inner.deeper.value += 1; }, count: () => fired });
</script>

<template><span data-out>ready</span></template>
