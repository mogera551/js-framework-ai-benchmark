<!-- The starting tree of t-filtered-summary for vue - NOT the reference.
     §4.1 puts an L4 task on an existing codebase and asks for a requirement to
     be added to it. This is that codebase: the list and the search over it,
     with no summary. -->
<script setup lang="ts">
import { computed, ref } from 'vue';

const matching = (rows: string[], search: string): string[] => {
  const needle = search.trim().toLowerCase();
  return needle === '' ? rows : rows.filter((r) => r.toLowerCase().includes(needle));
};

const rows = ref<string[]>([]);
const search = ref('');
const fresh = ref('');

const shown = computed(() => matching(rows.value, search.value));

const writeFresh = (e: Event) => { fresh.value = (e.target as HTMLInputElement).value; };
const writeSearch = (e: Event) => { search.value = (e.target as HTMLInputElement).value; };

const add = () => {
  if (!fresh.value.trim()) return;
  rows.value = [...rows.value, fresh.value];
  fresh.value = '';
};
</script>

<template>
  <div data-app>
    <input data-new :value="fresh" @input="writeFresh" />
    <button data-add @click="add">Add</button>
    <input data-search :value="search" @input="writeSearch" />
    <ul>
      <li data-row v-for="(row, i) in shown" :key="`${row}-${i}`">{{ row }}</li>
    </ul>
  </div>
</template>
