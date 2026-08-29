<script setup lang="ts">
defineProps<{ readEnv: () => string }>();
</script>
<template><span data-stamp :class="readEnv().replace(/ /g, '-')">fixed</span></template>
