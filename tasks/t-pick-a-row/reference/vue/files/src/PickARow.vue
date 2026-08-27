<!-- The reference implementation of t-pick-a-row for vue.
     The editor is given the draft to show. That one binding is the whole of the
     norm this task targets: leave it off and the component still knows which
     row is picked and what it is called, so the count follows and every shipped
     test passes, while the editor stops showing the row that was picked. -->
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
    <input data-editor :value="draft" @input="writeDraft" />
    <span data-count>{{ pickedRow ? pickedRow.name.length : 0 }}</span>
    <button data-save @click="save">Save</button>
    <button data-remove @click="remove">Remove</button>
  </div>
</template>
