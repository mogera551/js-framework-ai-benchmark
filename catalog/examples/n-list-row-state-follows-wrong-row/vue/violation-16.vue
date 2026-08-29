<!-- VIOLATION 16 of n-list-row-state-follows-wrong-row (vue) — the re-align pass reads the saved notes back by position.
     The notes are held by id, which is right. The save and the restore disagree
     about what identifies a row, so the note lands against whatever took
     Apple's place. -->
<script lang="ts">
export type Item = { id: string; label: string };
</script>

<script setup lang="ts">
import { ref, watch } from 'vue';

const props = defineProps<{ items: Item[] }>();

const notes = ref<Record<string, string>>({});

watch(() => props.items, (next, previous) => {
  const saved = previous.map((it) => notes.value[it.id] ?? '');            // out, in order
  notes.value = Object.fromEntries(next.map((it, i) => [it.id, saved[i]])); // back, by position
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
