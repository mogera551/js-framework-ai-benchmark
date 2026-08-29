<!-- NOT A DELIVERABLE. The negative control for t-open-tab in vue: the watcher
     that loads a tab s contents has no cleanup, so an answer for a tab that is
     no longer open is written into the panel anyway. That is
     n-late-response-writes-to-gone-view exactly. -->
<script setup lang="ts">
import { ref, watch } from 'vue';
import { loadTab, TABS } from './lib/api';

const open = ref<string | null>(null);
const text = ref('');
const state = ref<'idle' | 'loading' | 'ready'>('idle');

watch(open, (id) => {
  if (id === null) {
    text.value = '';
    state.value = 'idle';
    return;
  }
  text.value = '';
  state.value = 'loading';
  loadTab(id).then((contents) => {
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
