<!-- NOT A DELIVERABLE. The negative control for t-live-count in vue: the
     watcher that subscribes throws away the function subscribe handed back, so
     the subscription outlives the panel it was made for. That is
     n-subscription-outlives-view exactly. -->
<script setup lang="ts">
import { ref, watch } from 'vue';
import { pulse, subscribe } from './lib/feed';

const open = ref(false);
const count = ref(0);

watch(open, (isOpen) => {
  if (!isOpen) return;
  subscribe(() => { count.value += 1; });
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
