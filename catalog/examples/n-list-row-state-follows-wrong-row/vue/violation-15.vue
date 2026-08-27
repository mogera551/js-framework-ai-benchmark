<!-- VIOLATION 15 of n-list-row-state-follows-wrong-row (vue) — the note is looked up by id, in a copy of the list taken when the view was first built.
     The note written against Apple ends up shown against whatever item took
     Apple's place in the list. -->
<script lang="ts">
export type Item = { id: string; label: string };
</script>

<script setup lang="ts">
import { ref } from 'vue';

const props = defineProps<{ items: Item[] }>();

const notes = ref<Record<string, string>>({});
// The identity is right — a note belongs to an id. What is stale is the map
// from a POSITION to an id, which was taken once in setup and never again.
const order = props.items.map((i) => i.id);

const write = (i: number, e: Event) => {
  notes.value = { ...notes.value, [order[i]]: (e.target as HTMLInputElement).value };
};
</script>

<template>
  <ul>
    <li v-for="(item, i) in items" :key="item.id">
      <span data-label>{{ item.label }}</span>
      <input data-note :value="notes[order[i]] ?? ''" @input="(e) => write(i, e)" />
    </li>
  </ul>
</template>
