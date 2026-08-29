<!-- Candidate 09: a shallow ref set to the value it already holds. -->
<script setup lang="ts">
import { shallowRef, watch } from 'vue';

const same = { tag: 'same' };
const box = shallowRef(same);
let fired = 0;
watch(box, () => { fired += 1; });

defineExpose({ bump: () => { box.value = same; }, count: () => fired });
</script>

<template><span data-out>ready</span></template>
