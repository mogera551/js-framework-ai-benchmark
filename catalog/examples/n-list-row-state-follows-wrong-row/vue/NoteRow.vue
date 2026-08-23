<!-- A row that holds its own note. Used by the variants whose mistake is the key. -->
<script setup lang="ts">
import { ref } from 'vue';

defineProps<{ label: string }>();
const note = ref('');
</script>

<template>
  <li>
    <span data-label>{{ label }}</span>
    <input data-note v-model="note" />
  </li>
</template>
