<!-- NOT A DELIVERABLE. The negative control for t-move-up in vue: the rows are
     identified by their POSITION (:key="i") and nothing else is changed. The two
     texts trade places and the two boxes do not, so each of the two rows is
     wearing the other's writing. That is n-list-row-state-follows-wrong-row exactly. -->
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
      <li data-row v-for="(row, i) in rows" :key="i">
        <span data-text>{{ row.text }}</span>
        <input data-note />
        <button data-up @click="moveUp(i)" :disabled="i === 0">Move up</button>
      </li>
    </ul>
  </div>
</template>
