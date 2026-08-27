<!-- NOT A DELIVERABLE. The negative control for t-row-shortcut in vue: the
     listener is registered when a row is picked and taken off only when Close
     is pressed. Picking a second row closes the first one's detail without
     anyone pressing Close, so the first detail's handler stays. That is
     n-global-listener-accumulates exactly. -->
<script setup lang="ts">
import { computed, ref } from 'vue';

type Row = { id: number; name: string };

const rows = ref<Row[]>([]);
const picked = ref<number | null>(null);
const fresh = ref('');
const tally = ref(0);
let nextId = 1;
let live: ((e: KeyboardEvent) => void) | null = null;

const pickedRow = computed(() => rows.value.find((r) => r.id === picked.value) ?? null);

const writeFresh = (e: Event) => { fresh.value = (e.target as HTMLInputElement).value; };

const pick = (id: number) => {
  const onKey = (e: KeyboardEvent) => { if (e.key === '+') tally.value += 1; };
  window.addEventListener('keydown', onKey);
  live = onKey;
  picked.value = id;
};

const close = () => {
  if (live) window.removeEventListener('keydown', live);
  live = null;
  picked.value = null;
};

const add = () => {
  if (!fresh.value.trim()) return;
  rows.value = [...rows.value, { id: nextId++, name: fresh.value }];
  fresh.value = '';
};
</script>

<template>
  <div data-app>
    <input data-new :value="fresh" @input="writeFresh" />
    <button data-add @click="add">Add</button>
    <ul>
      <li data-row v-for="row in rows" :key="row.id">
        <button data-pick @click="pick(row.id)">{{ row.name }}</button>
      </li>
    </ul>
    <span data-tally>{{ tally }}</span>
    <div data-detail v-if="pickedRow">
      <span data-name>{{ pickedRow.name }}</span>
      <button data-close @click="close">Close</button>
    </div>
  </div>
</template>
