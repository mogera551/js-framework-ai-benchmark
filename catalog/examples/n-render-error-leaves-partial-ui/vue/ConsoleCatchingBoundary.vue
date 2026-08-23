<!-- Contains the failure and writes it where no part of the application can
     act on it. -->
<script setup lang="ts">
import { onErrorCaptured, ref } from 'vue';

const failed = ref(false);
onErrorCaptured((e) => {
  console.error('boundary caught', e);
  failed.value = true;
  return false;
});
</script>

<template>
  <span v-if="failed" data-failed>unavailable</span>
  <slot v-else />
</template>
