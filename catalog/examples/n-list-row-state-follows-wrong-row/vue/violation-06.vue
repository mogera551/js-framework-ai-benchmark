<!-- VIOLATION 06 of n-list-row-state-follows-wrong-row (vue) — the parent keeps the notes in an array indexed by position.
     The row is identified by where it is, so reversing the list leaves the note
     behind and it is shown against a different item. -->
<script lang="ts">
export type Item = { id: string; label: string };
</script>

<script setup lang="ts">
import { ref } from 'vue';
import RowGiven from './RowGiven.vue';

const props = defineProps<{ items: Item[] }>();

const notes = ref<string[]>(props.items.map(() => ''));
const write = (i: number, value: string) => { notes.value[i] = value; };
</script>

<template>
  <ul>
    <RowGiven
      v-for="(item, i) in items"
      :key="item.id"
      :label="item.label"
      :note="notes[i] ?? ''"
      @update:note="write(i, $event)"
    />
  </ul>
</template>
