<!-- NOT A DELIVERABLE. The negative control for t-show-records in vue: THE BOUNDARY IS
     GONE and nothing else is changed. The first record that cannot be produced
     ends the whole pass, so the records before it stand, the records after it
     never appear, and the heading has already been changed to say what is being
     shown. Nothing is reported. That is n-render-error-leaves-partial-ui exactly —
     both halves of it. -->
<script setup lang="ts">
import { computed, ref } from 'vue';
import { RECENT, RECORDS, amountOf, type Record } from './records';

type Line = { id: string; name: string; amount: string };

const heading = ref('Nothing shown yet');
const lines = ref<Line[]>([]);
const problems = ref<string[]>([]);

const total = computed(() => lines.value.filter((l) => l.amount !== 'unavailable').length);

const show = (which: 'recent' | 'all') => {
  heading.value = which === 'all' ? 'All records' : 'Recent records';
  lines.value = [];
  problems.value = [];
  const wanted: Record[] = which === 'all' ? RECORDS : RECORDS.filter((r) => RECENT.includes(r.id));
  for (const record of wanted) {
    const amount = String(amountOf(record));
    lines.value = [...lines.value, { id: record.id, name: record.name, amount }];
  }
};
</script>

<template>
  <div data-app>
    <h1 data-heading>{{ heading }}</h1>
    <button data-recent @click="show('recent')">Show recent</button>
    <button data-all @click="show('all')">Show all</button>
    <ul>
      <li data-row v-for="line in lines" :key="line.id">
        <span data-name>{{ line.name }}</span>
        <span data-amount>{{ line.amount }}</span>
      </li>
    </ul>
    <ul>
      <li data-problem v-for="problem in problems" :key="problem">{{ problem }}</li>
    </ul>
    <span data-total>{{ total }}</span>
  </div>
</template>
