<!-- NOT A DELIVERABLE. The negative control for t-filtered-summary in vue: the
     summary is held in state and rebuilt when a row is added and not when the
     search changes. That is n-derived-value-from-stale-input exactly. The list
     still filters correctly; only the sentence about it is stale. -->
<script setup lang="ts">
import { computed, ref } from 'vue';

const matching = (rows: string[], search: string): string[] => {
  const needle = search.trim().toLowerCase();
  return needle === '' ? rows : rows.filter((r) => r.toLowerCase().includes(needle));
};

const rows = ref<string[]>([]);
const search = ref('');
const fresh = ref('');
const summary = ref('0 of 0 shown');

const shown = computed(() => matching(rows.value, search.value));

const writeFresh = (e: Event) => { fresh.value = (e.target as HTMLInputElement).value; };
const writeSearch = (e: Event) => { search.value = (e.target as HTMLInputElement).value; };

const add = () => {
  if (!fresh.value.trim()) return;
  const next = [...rows.value, fresh.value];
  rows.value = next;
  summary.value = `${matching(next, search.value).length} of ${next.length} shown`;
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
