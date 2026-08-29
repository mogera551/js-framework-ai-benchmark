<!-- Contains the failure and tells nobody. -->
<script setup lang="ts">
import { onErrorCaptured, ref } from 'vue';

const failed = ref(false);
onErrorCaptured(() => { failed.value = true; return false; });
</script>

<template>
  <span v-if="failed" data-failed>unavailable</span>
  <slot v-else />
</template>
