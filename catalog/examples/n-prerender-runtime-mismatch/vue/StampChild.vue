<!-- The part that actually reads the environment for variant 10. -->
<script setup lang="ts">
defineProps<{ readEnv: () => string }>();
</script>

<template>
  <span data-stamp="10" data-allow-mismatch="style" :style="{ '--stamp': readEnv().replace(/ /g, '-') }">fixed</span>
</template>
