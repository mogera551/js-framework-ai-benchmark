<script setup lang="ts">
defineProps<{ readEnv: () => string }>();
</script>
<template><input data-stamp data-allow-mismatch="attribute" :value="readEnv()" /></template>
