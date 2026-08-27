<!-- NOT A DELIVERABLE. The negative control for t-double-all in vue: every
     addition a doubling makes is computed from the quantity as it stood when
     the press began, so all but the last are discarded. That is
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

const double = () => {
  for (const row of rows.value) {
    const was = row.qty;
    for (let i = 0; i < was; i++) {
      rows.value = rows.value.map((r) => (r.id === row.id ? { ...r, qty: was + 1 } : r));
    }
  }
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
    <button data-double @click="double">Double</button>
    <ul>
      <li data-row v-for="row in rows" :key="row.id">
        <span data-name>{{ row.name }}</span>
        <span data-qty>{{ row.qty }}</span>
        <button data-one @click="bump(row.id)">+1</button>
      </li>
    </ul>
  </div>
</template>
