<!-- One row of t-show-detail. It holds its own open/closed state, which is why
     which row the framework decides this instance is matters. -->
<script setup lang="ts">
import { ref } from 'vue';
import type { Item } from './items';

defineProps<{ item: Item }>();
const emit = defineEmits<{ toggle: [] }>();

const open = ref(false);
</script>

<template>
  <li data-row>
    <span data-text>{{ item.text }}</span>
    <button data-toggle @click="emit('toggle')">Done</button>
    <button data-open @click="open = !open">Open</button>
    <span v-if="open" data-detail>{{ item.text }} in full</span>
  </li>
</template>
