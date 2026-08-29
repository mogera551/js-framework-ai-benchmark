<!-- A try around the slot. The slot's contents are not produced here — Vue
     produces them later — so nothing this try can see ever throws. -->
<script setup lang="ts">
defineProps<{ report: (e: unknown) => void }>();

let rendered = true;
try {
  rendered = true;
} catch {
  rendered = false;
}
</script>

<template>
  <slot v-if="rendered" />
  <span v-else data-failed>unavailable</span>
</template>
