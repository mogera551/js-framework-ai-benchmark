<!-- Fails after it is on the screen rather than while producing itself. -->
<script setup lang="ts">
import { onMounted } from 'vue';

onMounted(() => { throw new Error('while producing this part'); });
</script>

<template><span data-boom /></template>
