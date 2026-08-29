<!-- VIOLATION 08 of n-list-row-state-follows-wrong-row (vue) — the notes are in a table outside the component, indexed by position.
     The row is identified by where it is, so reversing the list leaves the note
     behind and it is shown against a different item. -->
<script lang="ts">
export type Item = { id: string; label: string };

const notes: string[] = [];
</script>

<script setup lang="ts">
import { ref } from 'vue';
import RowGiven from './RowGiven.vue';

const props = defineProps<{ items: Item[] }>();

const bump = ref(0);
const write = (i: number, value: string) => { notes[i] = value; bump.value += 1; };
const read = (i: number) => (bump.value, notes[i] ?? '');
</script>

<template>
  <ul>
    <RowGiven
      v-for="(item, i) in items"
      :key="item.id"
      :label="item.label"
      :note="read(i)"
      @update:note="write(i, $event)"
    />
  </ul>
</template>
