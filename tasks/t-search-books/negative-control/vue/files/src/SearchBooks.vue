<!-- NOT A DELIVERABLE. The negative control for t-search-books in vue: THE CHECK THAT AN
     ANSWER IS STILL THE ONE BEING WAITED FOR IS GONE, and nothing else is
     changed. Whatever comes back is written down, so the slower answer to the
     shorter term lands last and replaces the results the reader was waiting for.
     That is n-stale-response-overwrites-fresh exactly. -->
<script setup lang="ts">
import { ref } from 'vue';
import { search } from './lib/api';

const term = ref('');
const answeredFor = ref('');
const status = ref('ready');
const results = ref<string[]>([]);
let asked = 0;

const ask = (next: string) => {
  term.value = next;
  asked += 1;
  if (next === '') {
    results.value = [];
    answeredFor.value = '';
    status.value = 'ready';
    return;
  }
  const mine = asked;
  status.value = 'searching';
  void search(next).then((found) => {
    void mine;
    results.value = found;
    answeredFor.value = next;
    status.value = 'ready';
  });
};

const write = (e: Event) => { ask((e.target as HTMLInputElement).value); };
</script>

<template>
  <div data-app>
    <input data-term :value="term" @input="write" />
    <span data-for>{{ answeredFor }}</span>
    <span data-status>{{ status }}</span>
    <ul>
      <li data-result v-for="title in results" :key="title">{{ title }}</li>
    </ul>
  </div>
</template>
