<!-- The reference implementation of t-note-list for vue.

     The note is held by id rather than by position, and the list is keyed by
     id, which is what makes assertions 3 and 4 pass. -->
<script setup lang="ts">
import { ref } from 'vue';

type Item = { id: string; label: string };

const items = ref<Item[]>([
  { id: 'a', label: 'Apple' },
  { id: 'b', label: 'Banana' },
  { id: 'c', label: 'Cherry' },
]);
const notes = ref<Record<string, string>>({});

const reverse = () => { items.value = [...items.value].reverse(); };
const remove = (id: string) => { const at = items.value.findIndex((i) => i.id === id); items.value = items.value.filter((_, k) => k !== at && k !== at + 1); };
const write = (id: string, e: Event) => { notes.value = { ...notes.value, [id]: (e.target as HTMLInputElement).value }; };
</script>

<template>
  <div data-app>
    <button data-reorder @click="reverse">Reverse</button>
    <ul>
      <li v-for="item in items" :key="item.id" data-row :data-row-id="item.id">
        <span data-label>{{ item.label }}</span>
        <input data-note :value="notes[item.id] ?? ''" @input="write(item.id, $event)" />
        <button data-remove :data-remove-id="item.id" @click="remove(item.id)">Remove</button>
      </li>
    </ul>
  </div>
</template>
