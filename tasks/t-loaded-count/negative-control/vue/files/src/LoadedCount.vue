<!-- NOT A DELIVERABLE. The negative control for t-loaded-count in vue: the status
     and the rows are no longer one step. The status says ready while the rows are
     still on their way, the note is written against that page, and it says so for
     good. That is n-partial-state-observed exactly. -->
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
    status.value = 'ready';
    setTimeout(() => { rows.value = next; }, 0);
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
