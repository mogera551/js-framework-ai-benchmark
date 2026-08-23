<!-- A row that asks an injected store for its note. Which key it asks with is
     the whole question this norm turns on. -->
<script setup lang="ts">
import { inject } from 'vue';

type Where = { index: number; id: string };
type NoteStore = { read: (w: Where) => string; write: (w: Where, value: string) => void };

const props = defineProps<{ label: string; index: number; id: string }>();
const notes = inject<NoteStore>('notes')!;
</script>

<template>
  <li>
    <span data-label>{{ label }}</span>
    <input
      data-note
      :value="notes.read({ index: props.index, id: props.id })"
      @input="notes.write({ index: props.index, id: props.id }, ($event.target as HTMLInputElement).value)"
    />
  </li>
</template>
