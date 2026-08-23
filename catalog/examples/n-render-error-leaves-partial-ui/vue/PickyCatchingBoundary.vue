<!-- Handles the failures it recognises and lets everything else go past.
     In Vue that is what returning anything other than false means. -->
<script setup lang="ts">
import { onErrorCaptured, ref } from 'vue';

class KnownFailure extends Error {}

const props = defineProps<{ report: (e: unknown) => void }>();
const failed = ref(false);

onErrorCaptured((e) => {
  if (!(e instanceof KnownFailure)) return true;   // unfamiliar: send it upward
  failed.value = true;
  props.report(e);
  return false;
});
</script>

<template>
  <span v-if="failed" data-failed>unavailable</span>
  <slot v-else />
</template>
