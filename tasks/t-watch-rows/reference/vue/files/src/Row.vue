<!-- One row, which owns whether it is being watched and the subscription that
     goes with it. The watcher hands the undo function to onCleanup, and that is
     the whole of the norm this task targets. -->
<script setup lang="ts">
import { ref, watch } from 'vue';
import { subscribe } from './lib/feed';

const props = defineProps<{ id: string; label: string; onAnswer: () => void }>();

const watching = ref(false);

watch(watching, (on, _previous, onCleanup) => {
  if (!on) return;
  const off = subscribe(() => props.onAnswer());
  onCleanup(off);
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
