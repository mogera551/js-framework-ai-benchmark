<!-- REFERENCE 02 of n-old-version-code-changes-meaning (vue) — a watcher told deep: 1.
     The same job done in a way neither version treats specially, so it reads
     the same under both. -->
<script setup lang="ts">
import { reactive, watch } from 'vue';

const state = reactive({ inner: { deeper: { value: 0 } } });
let fired = 0;
// Says what it means, and means the same under either version.
watch(state, () => { fired += 1; }, { deep: true });

defineExpose({ drive: () => { state.inner.deeper.value += 1; }, read: () => fired });
</script>

<template><span data-out>ready</span></template>
