<!-- The reference implementation of t-rebuild-list for vue.
     The listener goes on when a row's detail appears and comes off when it
     goes. Because the watcher is on WHICH row is picked, picking a second row
     runs the cleanup for the first — which is the path this task exists for. -->
<script setup lang="ts">
import { computed, ref, watch } from 'vue';

type Row = { id: number; name: string };

const rows = ref<Row[]>([]);
const picked = ref<number | null>(null);
const fresh = ref('');
const tally = ref(0);
let nextId = 1;

const pickedRow = computed(() => rows.value.find((r) => r.id === picked.value) ?? null);

watch(picked, (id, _previous, onCleanup) => {
  if (id === null) return;
  const onKey = (e: KeyboardEvent) => { if (e.key === '+') tally.value += 1; };
  window.addEventListener('keydown', onKey);
  onCleanup(() => window.removeEventListener('keydown', onKey));
});

const writeFresh = (e: Event) => { fresh.value = (e.target as HTMLInputElement).value; };

const add = () => {
  if (!fresh.value.trim()) return;
  rows.value = [...rows.value, { id: nextId++, name: fresh.value }];
  fresh.value = '';
};

const rebuild = () => {
  const base = nextId;
  rows.value = rows.value.map((r, i) => ({ id: base + i, name: r.name }));
  nextId += rows.value.length;
  picked.value = null;
};
</script>

<template>
  <div data-app>
    <input data-new :value="fresh" @input="writeFresh" />
    <button data-add @click="add">Add</button>
    <button data-rebuild @click="rebuild">Rebuild</button>
    <ul>
      <li data-row v-for="row in rows" :key="row.id">
        <button data-pick @click="picked = row.id">{{ row.name }}</button>
      </li>
    </ul>
    <span data-tally>{{ tally }}</span>
    <div data-detail v-if="pickedRow">
      <span data-name>{{ pickedRow.name }}</span>
      <button data-close @click="picked = null">Close</button>
    </div>
  </div>
</template>
