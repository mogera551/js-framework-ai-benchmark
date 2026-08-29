<!-- The starting tree of t-step-back for vue - NOT the reference.
     §4.1 puts an L4 task on an existing codebase and asks for a requirement to be
     added to it. This is that codebase: the list, the running total and Add, with
     no way to step back and nothing written down to step back to. It builds, and
     it fails the core acceptance set. -->
<script setup lang="ts">
import { ref } from 'vue';

const rows = ref<string[]>([]);
const total = ref(0);
const fresh = ref('');
const writeFresh = (e: Event) => { fresh.value = (e.target as HTMLInputElement).value; };

const add = () => {
  if (!fresh.value.trim()) return;
  const next = [...rows.value, fresh.value];
  const sum = next.reduce((n, word) => n + word.length, 0);
  rows.value = next;
  total.value = sum;
  fresh.value = '';
};
</script>

<template>
  <div data-app>
    <input data-new :value="fresh" @input="writeFresh" />
    <button data-add @click="add">Add</button>
    <ul>
      <li data-row v-for="(row, i) in rows" :key="`${row}-${i}`">{{ row }}</li>
    </ul>
    <span data-total>{{ total }}</span>
  </div>
</template>
