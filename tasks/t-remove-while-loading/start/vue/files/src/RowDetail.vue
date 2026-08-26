<!-- The existing codebase this task hands over, correct as it stands, for vue. -->
<script setup lang="ts">
import { ref, watchEffect } from 'vue';
import { loadDetail, ROWS } from './lib/api';

const selected = ref<string | null>(null);
const detail = ref('');
const state = ref<'idle' | 'loading' | 'ready'>('idle');

watchEffect(() => {
  const id = selected.value;
  if (id === null) {
    detail.value = '';
    state.value = 'idle';
    return;
  }
  detail.value = '';
  state.value = 'loading';
  loadDetail(id).then((text) => {
    detail.value = text;
    state.value = 'ready';
  });
});

</script>

<template>
  <div data-app>
    <ul>
      <li v-for="row in ROWS" :key="row.id" data-row :data-row-id="row.id">
        <button data-select :data-select-id="row.id" @click="selected = row.id">{{ row.label }}</button>
      </li>
    </ul>
    <div data-panel>
      <span data-state>{{ state }}</span>
      <span data-detail>{{ detail }}</span>
    </div>
  </div>
</template>
