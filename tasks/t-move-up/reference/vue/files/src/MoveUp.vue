<!-- The reference implementation of t-move-up for vue.
     The rows are identified by the row's own id (:key="row.id"), so when two rows swap
     the framework moves each box with its row rather than leaving it where it
     was. -->
<script setup lang="ts">
import { ref } from 'vue';
import { ROWS, type Row } from './rows';

const rows = ref<Row[]>(ROWS);

const moveUp = (at: number) => {
  if (at < 1) return;
  const next = [...rows.value];
  [next[at - 1], next[at]] = [next[at]!, next[at - 1]!];
  rows.value = next;
};
</script>

<template>
  <div data-app>
    <ul>
      <li data-row v-for="(row, i) in rows" :key="row.id">
        <span data-text>{{ row.text }}</span>
        <input data-note />
        <button data-up @click="moveUp(i)" :disabled="i === 0">Move up</button>
      </li>
    </ul>
  </div>
</template>
