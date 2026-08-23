<!-- Fails while producing itself, and the boundary it was carrying never
     exists to catch anything. -->
<script setup lang="ts">
import CatchingBoundary from './CatchingBoundary.vue';

defineProps<{ report: (e: unknown) => void }>();
throw new Error('while producing this part');
</script>

<template>
  <CatchingBoundary :report="report"><span /></CatchingBoundary>
</template>
