<!-- VIOLATION 03 of n-old-version-code-changes-meaning (vue) — a watcher told once: true.
     Vue 3.4 added the once option. Under 3.3 it was an unknown key and the watcher kept firing, which is what code written then did.
     It runs without error under the current version and means something else
     there. The other half of the evidence — that this is not what Vue 3.3 did —
     is measured by _vue33/under-33.test.ts against this same file. -->
<script setup lang="ts">
import { ref, watch } from 'vue';

const source = ref(0);
let fired = 0;
// Written when this option did not exist and was quietly ignored.
watch(source, () => { fired += 1; }, { once: true });

defineExpose({ drive: () => { source.value += 1; }, read: () => fired });
</script>

<template><span data-out>ready</span></template>
