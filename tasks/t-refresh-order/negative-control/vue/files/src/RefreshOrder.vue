<!-- NOT A DELIVERABLE. The negative control for t-refresh-order in vue: the rows are
     identified by their POSITION (:key="i") and nothing else is changed. The
     framework is told the row at that position is the same row it was, so it holds
     the box still and puts a different row's text beside it. The writing stays
     where it was on the page instead of going with its row. That is
     n-list-row-state-follows-wrong-row exactly. -->
<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { loadRows, type Row } from './lib/api';

const rows = ref<Row[]>([]);
let round = 0;

const fetchRound = () => {
  loadRows(round).then((next) => {
    round += 1;
    rows.value = next;
  });
};

onMounted(fetchRound);
</script>

<template>
  <div data-app>
    <button data-refresh @click="fetchRound">Refresh</button>
    <ul>
      <li data-row v-for="(row, i) in rows" :key="i">
        <span data-text>{{ row.text }}</span>
        <input data-note />
      </li>
    </ul>
  </div>
</template>
