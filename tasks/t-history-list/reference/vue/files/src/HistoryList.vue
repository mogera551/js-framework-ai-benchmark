<!-- The reference implementation of t-history-list for vue.
     The list and the count move in one step, so no render can catch them out of
     step and the history has nothing out of step to record. -->
<script setup lang="ts">
import { ref, watch } from 'vue';

const rows = ref<string[]>([]);
const count = ref(0);
const fresh = ref('');
const history = ref<string[]>(['0 rows, count 0']);
let last = '0 rows, count 0';

const writeFresh = (e: Event) => { fresh.value = (e.target as HTMLInputElement).value; };

// The history records every state the page shows, in the order it shows them.
watch([rows, count], () => {
  const now = `${rows.value.length} rows, count ${count.value}`;
  if (now === last) return;
  last = now;
  history.value = [...history.value, now];
}, { flush: 'post' });

const add = () => {
  if (!fresh.value.trim()) return;
  const next = [...rows.value, fresh.value];
  rows.value = next;
  count.value = next.length;
  fresh.value = '';
};
</script>

<template>
  <div data-app>
    <input data-new :value="fresh" @input="writeFresh" />
    <button data-add @click="add">Add</button>
    <ul>
      <li data-row v-for="(row, i) in rows" :key="`${row}-${i}`">{{ row }}</li>
    </ul>
    <span data-count>{{ count }}</span>
    <ol>
      <li data-entry v-for="(entry, i) in history" :key="i">{{ entry }}</li>
    </ol>
  </div>
</template>
