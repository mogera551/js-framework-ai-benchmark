<!-- The reference implementation of t-undo-rename for vue.
     The editor is given the draft to show. That one binding is the whole of the
     norm this task targets: leave it off and Undo still puts the right name
     back into the row and every shipped test passes, while the editor stops
     showing what Undo did. -->
<script setup lang="ts">
import { computed, ref } from 'vue';

type Row = { id: number; name: string };

const rows = ref<Row[]>([]);
const picked = ref<number | null>(null);
const draft = ref('');
const fresh = ref('');
const past = ref<Record<number, string[]>>({});
let nextId = 1;

const pickedRow = computed(() => rows.value.find((r) => r.id === picked.value) ?? null);

const writeFresh = (e: Event) => { fresh.value = (e.target as HTMLInputElement).value; };
const writeDraft = (e: Event) => { draft.value = (e.target as HTMLInputElement).value; };

const add = () => {
  if (!fresh.value.trim()) return;
  rows.value = [...rows.value, { id: nextId++, name: fresh.value }];
  fresh.value = '';
};

const pick = (row: Row) => {
  picked.value = row.id;
  draft.value = row.name;
};

const save = () => {
  const id = picked.value;
  const row = pickedRow.value;
  if (id === null || !row) return;
  past.value = { ...past.value, [id]: [...(past.value[id] ?? []), row.name] };
  rows.value = rows.value.map((r) => (r.id === id ? { ...r, name: draft.value } : r));
};

const undo = () => {
  const id = picked.value;
  if (id === null) return;
  const stack = past.value[id] ?? [];
  if (stack.length === 0) return;
  const back = stack[stack.length - 1]!;
  past.value = { ...past.value, [id]: stack.slice(0, -1) };
  rows.value = rows.value.map((r) => (r.id === id ? { ...r, name: back } : r));
  draft.value = back;
};
</script>

<template>
  <div data-app>
    <input data-new :value="fresh" @input="writeFresh" />
    <button data-add @click="add">Add</button>
    <ul>
      <li data-row v-for="row in rows" :key="row.id">
        <button data-pick @click="pick(row)">{{ row.name }}</button>
      </li>
    </ul>
    <input data-editor :value="draft" @input="writeDraft" />
    <span data-count>{{ pickedRow ? pickedRow.name.length : 0 }}</span>
    <button data-save @click="save">Save</button>
    <button data-undo @click="undo">Undo</button>
  </div>
</template>
