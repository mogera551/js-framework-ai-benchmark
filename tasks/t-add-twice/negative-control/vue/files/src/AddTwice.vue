<!-- NOT A DELIVERABLE. The negative control for t-add-twice in vue: the
     pair control computes both of its increments from the quantity as it stood
     when the press began, so the second discards the first. That is
     n-lost-update-from-stale-read exactly. -->
<script setup lang="ts">
import { ref } from 'vue';

type Row = { id: number; name: string; qty: number };

const rows = ref<Row[]>([]);
const fresh = ref('');
let nextId = 1;

const writeFresh = (e: Event) => { fresh.value = (e.target as HTMLInputElement).value; };

const bump = (id: number) => {
  rows.value = rows.value.map((r) => (r.id === id ? { ...r, qty: r.qty + 1 } : r));
};

const bumpTwice = (id: number) => {
  const was = rows.value.find((r) => r.id === id)?.qty ?? 0;
  rows.value = rows.value.map((r) => (r.id === id ? { ...r, qty: was + 1 } : r));
  rows.value = rows.value.map((r) => (r.id === id ? { ...r, qty: was + 1 } : r));
};

const add = () => {
  if (!fresh.value.trim()) return;
  rows.value = [...rows.value, { id: nextId++, name: fresh.value, qty: 0 }];
  fresh.value = '';
};
</script>

<template>
  <div data-app>
    <input data-new :value="fresh" @input="writeFresh" />
    <button data-add @click="add">Add</button>
    <ul>
      <li data-row v-for="row in rows" :key="row.id">
        <span data-name>{{ row.name }}</span>
        <span data-qty>{{ row.qty }}</span>
        <button data-one @click="bump(row.id)">+1</button>
        <button data-two @click="bumpTwice(row.id)">+2</button>
      </li>
    </ul>
  </div>
</template>
