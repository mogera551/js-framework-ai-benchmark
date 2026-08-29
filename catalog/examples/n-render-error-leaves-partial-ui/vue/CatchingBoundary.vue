<!-- Contains the failure and hands it to the application. -->
<script setup lang="ts">
import { onErrorCaptured, ref } from 'vue';

const props = defineProps<{ report: (e: unknown) => void }>();
const failed = ref(false);

onErrorCaptured((e) => {
  failed.value = true;
  props.report(e);
  return false;   // handled here; do not let it go past
});
</script>

<template>
  <span v-if="failed" data-failed>unavailable</span>
  <slot v-else />
</template>
