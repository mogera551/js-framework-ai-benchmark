<script setup lang="ts">
defineProps<{ readEnv: () => string }>();
</script>
<template><span data-stamp data-allow-mismatch="style" :style="{ content: readEnv() }">fixed</span></template>
