<!-- The reference implementation of t-filtered-summary for vue.
     The summary is worked out from both the rows and the search, every time. -->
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
const summary = computed(() => `${shown.value.length} of ${rows.value.length} shown`);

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
    <span data-summary>{{ summary }}</span>
  </div>
</template>
