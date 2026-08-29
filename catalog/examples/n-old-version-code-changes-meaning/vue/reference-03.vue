<!-- REFERENCE 03 of n-old-version-code-changes-meaning (vue) — a watcher told once: true.
     The same job done in a way neither version treats specially, so it reads
     the same under both. -->
<script setup lang="ts">
import { ref, watch } from 'vue';

const source = ref(0);
let fired = 0;
// Stops itself, which needs nothing the version has to supply.
const stop = watch(source, () => { fired += 1; stop(); });

defineExpose({ drive: () => { source.value += 1; }, read: () => fired });
</script>

<template><span data-out>ready</span></template>
