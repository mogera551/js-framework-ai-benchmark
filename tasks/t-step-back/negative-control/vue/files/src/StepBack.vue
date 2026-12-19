<!-- NOT A DELIVERABLE. The negative control for t-step-back in vue: the list and
     the total are no longer one step. The page renders once with the word on the
     list and the total still behind, that state is written down like any other,
     and Step back returns to it and leaves the page there. That is
     n-partial-state-observed exactly. -->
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
  setTimeout(() => { total.value = sum; }, 0);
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
