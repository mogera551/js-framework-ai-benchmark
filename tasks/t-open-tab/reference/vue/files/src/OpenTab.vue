<!-- The reference implementation of t-open-tab for vue.
     The watcher that loads a tab's contents carries a cleanup, and that cleanup
     is the whole of the norm this task targets. -->
<script setup lang="ts">
import { ref, watch } from 'vue';
import { loadTab, TABS } from './lib/api';

const open = ref<string | null>(null);
const text = ref('');
const state = ref<'idle' | 'loading' | 'ready'>('idle');

watch(open, (id, _previous, onCleanup) => {
  if (id === null) {
    text.value = '';
    state.value = 'idle';
    return;
  }
  let alive = true;
  onCleanup(() => { alive = false; });
  text.value = '';
  state.value = 'loading';
  loadTab(id).then((contents) => {
    if (!alive) return;
    text.value = contents;
    state.value = 'ready';
  });
});
</script>

<template>
  <div data-app>
    <button v-for="tab in TABS" :key="tab.id" data-tab :data-tab-id="tab.id" @click="open = tab.id">
      {{ tab.label }}
    </button>
    <button data-close @click="open = null">Close</button>
    <div data-panel>
      <span data-state>{{ state }}</span>
      <span data-text>{{ text }}</span>
    </div>
  </div>
</template>
