<!-- NOT A DELIVERABLE. The negative control for t-pick-a-row in vue: the
     reference with the editor s value binding taken away, and nothing else
     changed. The component still knows which row is picked and what it is
     called, so the count follows; nothing writes the picked row back into the
     editor. That is n-control-diverges-from-state exactly. -->
<script setup lang="ts">
import { computed, ref } from 'vue';

type Row = { id: number; name: string };

const rows = ref<Row[]>([]);
const picked = ref<number | null>(null);
const draft = ref('');
const fresh = ref('');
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
  if (picked.value === null) return;
  rows.value = rows.value.map((r) => (r.id === picked.value ? { ...r, name: draft.value } : r));
};

const remove = () => {
  if (picked.value === null) return;
  rows.value = rows.value.filter((r) => r.id !== picked.value);
  picked.value = null;
  draft.value = '';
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
    <input data-editor @input="writeDraft" />
    <span data-count>{{ pickedRow ? pickedRow.name.length : 0 }}</span>
    <button data-save @click="save">Save</button>
    <button data-remove @click="remove">Remove</button>
  </div>
</template>
