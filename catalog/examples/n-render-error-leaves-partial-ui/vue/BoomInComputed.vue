<!-- Fails inside a computed the template reads. -->
<script setup lang="ts">
import { computed } from 'vue';

const label = computed((): string => { throw new Error('while producing this part'); });
</script>

<template><span data-boom>{{ label }}</span></template>
