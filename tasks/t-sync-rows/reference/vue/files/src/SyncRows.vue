<!-- The reference implementation of t-sync-rows for vue.
     What arrives from the service is shown as it arrives: a row keeps the id the
     service gave it. A sync that brings in a new row inserts one row, and a sync
     that brings in nothing new changes nothing at all. -->
<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { loadRows, type Row } from './lib/api';

const rows = ref<Row[]>([]);
let round = 0;

const sync = () => {
  loadRows(round).then((next) => {
    round += 1;
    rows.value = next;
  });
};

onMounted(sync);
</script>

<template>
  <div data-app>
    <button data-sync @click="sync">Sync</button>
    <ul>
      <li data-row v-for="row in rows" :key="row.id">
        <span data-text>{{ row.text }}</span>
        <input data-note />
      </li>
    </ul>
  </div>
</template>
