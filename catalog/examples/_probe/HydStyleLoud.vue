<script setup lang="ts">
defineProps<{ readEnv: () => string }>();
</script>
<template><span data-stamp :style="{ '--stamp': readEnv().replace(/ /g, '-') }">fixed</span></template>
