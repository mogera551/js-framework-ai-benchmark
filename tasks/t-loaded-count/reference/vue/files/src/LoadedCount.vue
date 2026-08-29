<!-- The reference implementation of t-loaded-count for vue.
     The rows and the status move in one step, so the note — which is written when
     loading finishes and never again — is written against a page that already has
     the rows on it. -->
<script setup lang="ts">
import { ref, watch } from 'vue';
import { loadRows } from './lib/api';

const rows = ref<string[]>([]);
const status = ref<'idle' | 'loading' | 'ready'>('idle');
const note = ref('');

// What the page loaded, noted when loading finishes and not again.
watch(status, (now, before) => {
  if (before !== 'ready' && now === 'ready') {
    note.value = `Loaded ${rows.value.length} rows`;
  }
});

const load = () => {
  status.value = 'loading';
  loadRows(rows.value.length).then((next) => {
    rows.value = next;
    status.value = 'ready';
  });
};
</script>

<template>
  <div data-app>
    <button data-load @click="load">Load</button>
    <span data-status>{{ status }}</span>
    <ul>
      <li data-row v-for="row in rows" :key="row">{{ row }}</li>
    </ul>
    <span data-note>{{ note }}</span>
  </div>
</template>
