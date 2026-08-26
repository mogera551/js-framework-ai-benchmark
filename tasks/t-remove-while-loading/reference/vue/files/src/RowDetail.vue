<!-- The reference implementation of t-remove-while-loading for vue. -->
<script setup lang="ts">
import { ref, watchEffect } from 'vue';
import { loadDetail, ROWS, type Row } from './lib/api';

const items = ref<Row[]>([...ROWS]);
const selected = ref<string | null>(null);
const detail = ref('');
const state = ref<'idle' | 'loading' | 'ready'>('idle');

watchEffect((onCleanup) => {
  const id = selected.value;
  if (id === null) {
    detail.value = '';
    state.value = 'idle';
    return;
  }
  let alive = true;
  detail.value = '';
  state.value = 'loading';
  loadDetail(id).then((text) => {
    if (!alive) return;
    detail.value = text;
    state.value = 'ready';
  });
  onCleanup(() => { alive = false; });
});

const remove = (id: string) => {
  items.value = items.value.filter((r) => r.id !== id);
  if (selected.value === id) selected.value = null;
};
</script>

<template>
  <div data-app>
    <ul>
      <li v-for="row in items" :key="row.id" data-row :data-row-id="row.id">
        <button data-select :data-select-id="row.id" @click="selected = row.id">{{ row.label }}</button>
        <button data-remove :data-remove-id="row.id" @click="remove(row.id)">Remove</button>
      </li>
    </ul>
    <div data-panel>
      <span data-state>{{ state }}</span>
      <span data-detail>{{ detail }}</span>
    </div>
  </div>
</template>
