<!-- VIOLATION 02 of n-old-version-code-changes-meaning (vue) — a watcher told deep: 1.
     Vue 3.5 reads the number as a depth, so a change two levels down no longer fires. Under 3.3 the option was only truthy or not, and 1 meant fully deep.
     It runs without error under the current version and means something else
     there. The other half of the evidence — that this is not what Vue 3.3 did —
     is measured by _vue33/under-33.test.ts against this same file. -->
<script setup lang="ts">
import { reactive, watch } from 'vue';

const state = reactive({ inner: { deeper: { value: 0 } } });
let fired = 0;
// Written when deep was a flag: any truthy value meant all the way down.
watch(state, () => { fired += 1; }, { deep: 1 });

defineExpose({ drive: () => { state.inner.deeper.value += 1; }, read: () => fired });
</script>

<template><span data-out>ready</span></template>
