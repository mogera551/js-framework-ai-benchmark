<!-- The reference implementation of t-step-back for vue.
     The list and the total move in one step, so no state written down is a state
     the page was never meant to be in, and stepping back can only land on one it
     was. -->
<script setup lang="ts">
import { ref, watch } from 'vue';

type Snap = { rows: string[]; total: number };

const same = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i]);

const rows = ref<string[]>([]);
const total = ref(0);
const fresh = ref('');
const depth = ref(1);
// The stack is a plain array, not a ref: it is not what the page renders, and
// a watcher that read what it writes would schedule itself.
let past: Snap[] = [{ rows: [], total: 0 }];

// Every state the page shows is written down, so Step back has somewhere to go.
watch([rows, total], () => {
  const top = past[past.length - 1]!;
  if (top.total === total.value && same(top.rows, rows.value)) return;
  past.push({ rows: rows.value, total: total.value });
  depth.value = past.length;
}, { flush: 'post' });

const writeFresh = (e: Event) => { fresh.value = (e.target as HTMLInputElement).value; };

const add = () => {
  if (!fresh.value.trim()) return;
  const next = [...rows.value, fresh.value];
  const sum = next.reduce((n, word) => n + word.length, 0);
  rows.value = next;
  total.value = sum;
  fresh.value = '';
};

const stepBack = () => {
  if (past.length < 2) return;
  const there = past[past.length - 2]!;
  past.pop();
  rows.value = there.rows;
  total.value = there.total;
  depth.value = past.length;
};
</script>

<template>
  <div data-app>
    <input data-new :value="fresh" @input="writeFresh" />
    <button data-add @click="add">Add</button>
    <button data-back @click="stepBack" :disabled="depth < 2">Step back</button>
    <ul>
      <li data-row v-for="(row, i) in rows" :key="`${row}-${i}`">{{ row }}</li>
    </ul>
    <span data-total>{{ total }}</span>
  </div>
</template>
