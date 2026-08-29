<!-- REFERENCE 16 of n-render-error-leaves-partial-ui (vue) — the boundary tells the application and lets the failure go past it anyway.
     A boundary above the failing part contains it and hands it to the
     application, and the rest of the interface is left standing. -->
<script setup lang="ts">
import { onErrorCaptured, ref } from 'vue';
import FailingPart from './FailingPart.vue';

const props = defineProps<{ report: (e: unknown) => void }>();

const failed = ref(false);

onErrorCaptured((e) => {
  failed.value = true;
  props.report(e);
  return false;   // handled here; do not let it go past
});
</script>

<template>
  <div>
    <header data-header>still here</header>
    <span v-if="failed" data-failed>unavailable</span>
    <FailingPart v-else />
  </div>
</template>
