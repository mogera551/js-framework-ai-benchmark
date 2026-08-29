<script setup lang="ts">
defineProps<{ readEnv: () => string }>();
</script>
<template><span data-stamp data-allow-mismatch="class" :class="readEnv().replace(/ /g, '-')">fixed</span></template>
