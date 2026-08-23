<script setup lang="ts">
defineProps<{ readEnv: () => string }>();
</script>
<template><span data-stamp data-allow-mismatch="text">{{ readEnv() }}</span></template>
