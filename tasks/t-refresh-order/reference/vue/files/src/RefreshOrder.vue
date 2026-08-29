<!-- The reference implementation of t-refresh-order for vue.
     The rows are identified by the row's own id (:key="row.id"), so when the service
     sends the list back in another order the framework moves each box with its
     row rather than leaving it where it was. -->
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
      <li data-row v-for="(row, i) in rows" :key="row.id">
        <span data-text>{{ row.text }}</span>
        <input data-note />
      </li>
    </ul>
  </div>
</template>
