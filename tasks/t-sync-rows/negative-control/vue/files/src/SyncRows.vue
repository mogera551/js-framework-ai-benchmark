<!-- NOT A DELIVERABLE. The negative control for t-sync-rows in vue: every answer from
     the service is given ids STAMPED WITH THE FETCH THEY CAME BACK ON, and nothing
     else is changed. Every row is therefore a new row on every sync — including a
     sync that brought back exactly what the page was already showing — so every
     row is thrown away and made again, and the note somebody was writing goes with
     it. That is n-list-row-interaction-lost exactly. -->
<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { loadRows, type Row } from './lib/api';

const rows = ref<Row[]>([]);
let round = 0;

const sync = () => {
  loadRows(round).then((next) => {
    round += 1;
    rows.value = next.map((r) => ({ ...r, id: `${round}-${r.id}` }));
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
