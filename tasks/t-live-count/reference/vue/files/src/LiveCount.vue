<!-- The reference implementation of t-live-count for vue.
     The watcher that subscribes hands the undo function to onCleanup, and that
     is the whole of the norm this task targets. -->
<script setup lang="ts">
import { ref, watch } from 'vue';
import { pulse, subscribe } from './lib/feed';

const open = ref(false);
const count = ref(0);

watch(open, (isOpen, _previous, onCleanup) => {
  if (!isOpen) return;
  const off = subscribe(() => { count.value += 1; });
  onCleanup(off);
});
</script>

<template>
  <div data-app>
    <button data-open @click="open = true">Open</button>
    <button data-pulse @click="pulse()">Pulse</button>
    <span data-count>{{ count }}</span>
    <div data-panel v-if="open">
      <button data-close @click="open = false">Close</button>
    </div>
  </div>
</template>
