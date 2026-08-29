<!-- REFERENCE 16 of n-list-row-state-follows-wrong-row (vue) — the re-align pass reads the saved notes back by position.
     The row is identified by the item it is for, so the note written against
     Apple is still against Apple after the list is reversed. -->
<script lang="ts">
export type Item = { id: string; label: string };
</script>

<script setup lang="ts">
import { ref, watch } from 'vue';

const props = defineProps<{ items: Item[] }>();

const notes = ref<Record<string, string>>({});

watch(() => props.items, (next, previous) => {
  const saved = new Map(previous.map((it) => [it.id, notes.value[it.id] ?? '']));
  notes.value = Object.fromEntries(next.map((it) => [it.id, saved.get(it.id) ?? '']));
});

const write = (id: string, e: Event) => {
  notes.value = { ...notes.value, [id]: (e.target as HTMLInputElement).value };
};
</script>

<template>
  <ul>
    <li v-for="item in items" :key="item.id">
      <span data-label>{{ item.label }}</span>
      <input data-note :value="notes[item.id] ?? ''" @input="(e) => write(item.id, e)" />
    </li>
  </ul>
</template>
