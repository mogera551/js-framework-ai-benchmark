<!-- Candidate 12: a watcher on a reactive array that is replaced in place. -->
<script setup lang="ts">
import { reactive, watch } from 'vue';

const state = reactive({ list: [1, 2, 3] });
let fired = 0;
watch(() => state.list, () => { fired += 1; });

defineExpose({ bump: () => { state.list.push(4); }, count: () => fired });
</script>

<template><span data-out>ready</span></template>
