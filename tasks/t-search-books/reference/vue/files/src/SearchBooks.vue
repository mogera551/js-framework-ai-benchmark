<!-- The reference implementation of t-search-books for vue.
     Every search is numbered, and an answer is written down only if it is the
     answer to the LATEST question. An answer to a question the reader has already
     typed past is dropped where it lands. -->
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
    if (mine !== asked) return;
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
