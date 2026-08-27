<!-- NOT A DELIVERABLE. One row of the negative control for t-unwatch-all in vue:
     the watcher that subscribes throws away the undo function, so a row that
     has been unwatched goes on answering. That is
     n-subscription-outlives-view exactly. -->
<script setup lang="ts">
import { ref, watch } from 'vue';
import { subscribe } from './lib/feed';

const props = defineProps<{ id: string; label: string; onAnswer: () => void }>();

const watching = ref(false);

watch(watching, (on) => {
  if (!on) return;
  subscribe(() => props.onAnswer());
});
</script>

<template>
  <li data-row :data-row-id="id" :data-watching="watching ? 'yes' : 'no'">
    <span data-label>{{ label }}</span>
    <button data-watch :data-watch-id="id" @click="watching = !watching">
      {{ watching ? 'Unwatch' : 'Watch' }}
    </button>
  </li>
</template>
