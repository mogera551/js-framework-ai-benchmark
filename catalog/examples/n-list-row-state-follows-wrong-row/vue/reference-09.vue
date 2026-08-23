<!-- REFERENCE 09 of n-list-row-state-follows-wrong-row (vue) — the notes are in a map keyed by the index.
     The row is identified by the item it is for, so the note written against
     Apple is still against Apple after the list is reversed. -->
<script lang="ts">
export type Item = { id: string; label: string };

const notes = new Map<string, string>();
</script>

<script setup lang="ts">
import { ref } from 'vue';
import RowGiven from './RowGiven.vue';

const props = defineProps<{ items: Item[] }>();

const bump = ref(0);
const write = (id: string, value: string) => { notes.set(id, value); bump.value += 1; };
const read = (id: string) => (bump.value, notes.get(id) ?? '');
</script>

<template>
  <ul>
    <RowGiven
      v-for="item in items"
      :key="item.id"
      :label="item.label"
      :note="read(item.id)"
      @update:note="write(item.id, $event)"
    />
  </ul>
</template>
