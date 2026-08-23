<!-- Records the failure and leaves it for a reader that does not exist. -->
<script setup lang="ts">
import { onErrorCaptured, ref } from 'vue';

const pending: unknown[] = [];
const failed = ref(false);

onErrorCaptured((e) => {
  pending.push(e);
  failed.value = true;
  return false;
});
</script>

<template>
  <span v-if="failed" data-failed>unavailable</span>
  <slot v-else />
</template>
