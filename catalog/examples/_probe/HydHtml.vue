<script setup lang="ts">
defineProps<{ readEnv: () => string }>();
</script>
<template><span data-stamp data-allow-mismatch="children" v-html="readEnv()" /></template>
