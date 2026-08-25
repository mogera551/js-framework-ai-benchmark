<!-- The reference implementation of t-reload-key for vue. -->
<script setup lang="ts">
import { ref, watchEffect } from 'vue';
import { loadItems, type Item } from './lib/api';

const open = ref(false);
const asked = ref(0);
const state = ref<'idle' | 'loading' | 'ready'>('idle');
const items = ref<Item[]>([]);

const openPanel = () => {
  open.value = true;
  ask();
};

const ask = () => {
  asked.value += 1;
  state.value = 'loading';
  loadItems().then((rows) => {
    items.value = rows;
    state.value = 'ready';
  });
};

watchEffect((onCleanup) => {
  if (!open.value) return;
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'r') ask();
  };
  window.addEventListener('keydown', onKey);
  onCleanup(() => window.removeEventListener('keydown', onKey));
});
</script>

<template>
  <div data-app>
    <button data-open @click="openPanel">Open</button>
    <span data-asked>{{ asked }}</span>
    <span data-state>{{ state }}</span>
    <div v-if="open" data-panel>
      <button data-close @click="open = false">Close</button>
      <ul>
        <li v-for="item in items" :key="item.id" data-row>{{ item.label }}</li>
      </ul>
    </div>
  </div>
</template>
