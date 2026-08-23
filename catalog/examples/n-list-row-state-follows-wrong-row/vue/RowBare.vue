<!-- A row whose note lives only in the DOM node, so what survives a reorder is
     whatever Vue leaves at that position. -->
<script setup lang="ts">
defineProps<{ label: string }>();
</script>

<template>
  <li>
    <span data-label>{{ label }}</span>
    <input data-note />
  </li>
</template>
