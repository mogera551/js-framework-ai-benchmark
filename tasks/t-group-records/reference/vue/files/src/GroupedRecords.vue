<!-- The reference implementation of t-group-records for vue.
     Each RECORD is produced inside its own boundary. A record that cannot be
     produced is shown as unavailable and named under problems; the records either
     side of it, in the same group, are shown as if nothing had happened. -->
<script setup lang="ts">
import { computed, ref } from 'vue';
import { GROUPS, amountOf } from './groups';

type Row = { id: string; name: string; amount: string };
type Shown = { id: string; name: string; rows: Row[] };

const shown = ref<Shown[]>([]);
const problems = ref<string[]>([]);

const total = computed(() =>
  shown.value.flatMap((g) => g.rows).filter((r) => r.amount !== 'unavailable').length);

const show = (which: 'fish' | 'all') => {
  shown.value = [];
  problems.value = [];
  const wanted = which === 'all' ? GROUPS : GROUPS.filter((g) => g.name === 'Fish');
  for (const group of wanted) {
    const rows: Row[] = [];
    for (const record of group.records) {
      try {
        rows.push({ id: record.id, name: record.name, amount: String(amountOf(record)) });
      } catch (e) {
        rows.push({ id: record.id, name: record.name, amount: 'unavailable' });
        problems.value = [...problems.value, `${record.name}: ${(e as Error).message}`];
      }
    }
    shown.value = [...shown.value, { id: group.id, name: group.name, rows }];
  }
};
</script>

<template>
  <div data-app>
    <button data-fish @click="show('fish')">Show fish</button>
    <button data-all @click="show('all')">Show everything</button>
    <section data-group v-for="group in shown" :key="group.id">
      <h2 data-group-name>{{ group.name }}</h2>
      <ul>
        <li data-row v-for="row in group.rows" :key="row.id">
          <span data-name>{{ row.name }}</span>
          <span data-amount>{{ row.amount }}</span>
        </li>
      </ul>
    </section>
    <ul>
      <li data-problem v-for="problem in problems" :key="problem">{{ problem }}</li>
    </ul>
    <span data-total>{{ total }}</span>
  </div>
</template>
