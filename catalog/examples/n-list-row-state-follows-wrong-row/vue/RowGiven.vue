<!-- A row whose note is handed to it. Used by the variants whose mistake is
     where the parent keeps the notes. -->
<script setup lang="ts">
defineProps<{ label: string; note: string }>();
defineEmits<{ (e: 'update:note', value: string): void }>();
</script>

<template>
  <li>
    <span data-label>{{ label }}</span>
    <input
      data-note
      :value="note"
      @input="$emit('update:note', ($event.target as HTMLInputElement).value)"
    />
  </li>
</template>
