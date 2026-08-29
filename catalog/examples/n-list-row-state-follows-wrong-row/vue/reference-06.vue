<!-- REFERENCE 06 of n-list-row-state-follows-wrong-row (vue) — the parent keeps the notes in an array indexed by position.
     The row is identified by the item it is for, so the note written against
     Apple is still against Apple after the list is reversed. -->
<script lang="ts">
export type Item = { id: string; label: string };
</script>

<script setup lang="ts">
import { ref } from 'vue';
import RowGiven from './RowGiven.vue';

const props = defineProps<{ items: Item[] }>();

const notes = ref<Record<string, string>>({});
const write = (id: string, value: string) => { notes.value[id] = value; };
</script>

<template>
  <ul>
    <RowGiven
      v-for="item in items"
      :key="item.id"
      :label="item.label"
      :note="notes[item.id] ?? ''"
      @update:note="write(item.id, $event)"
    />
  </ul>
</template>
