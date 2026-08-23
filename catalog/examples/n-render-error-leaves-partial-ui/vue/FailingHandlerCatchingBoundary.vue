<!-- Catches, and fails while handling. The handler never reaches its report
     and never returns false, so the failure is neither told nor stopped. -->
<script setup lang="ts">
import { onErrorCaptured, ref } from 'vue';

const props = defineProps<{ report: (e: unknown) => void }>();
const failed = ref(false);

onErrorCaptured((e) => {
  failed.value = true;
  describe(e);            // fails here, before the report and before the return
  props.report(e);
  return false;
});

function describe(e: unknown): string {
  return (e as { detail: { summary: string } }).detail.summary;
}
</script>

<template>
  <span v-if="failed" data-failed>unavailable</span>
  <slot v-else />
</template>
