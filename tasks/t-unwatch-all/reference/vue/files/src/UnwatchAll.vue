<!-- The reference implementation of t-unwatch-all for vue. -->
<script setup lang="ts">
import { ref } from 'vue';
import { pulse } from './lib/feed';
import Row from './Row.vue';

const ROWS = [
  { id: 'a', label: 'Alpha' },
  { id: 'b', label: 'Bravo' },
];

const count = ref(0);
const generation = ref(0);
const answer = () => { count.value += 1; };
const unwatchAll = () => { generation.value += 1; };
</script>

<template>
  <div data-app>
    <button data-pulse @click="pulse()">Pulse</button>
    <button data-unwatch-all @click="unwatchAll">Unwatch all</button>
    <span data-count>{{ count }}</span>
    <ul>
      <Row v-for="row in ROWS" :key="`${row.id}-${generation}`" :id="row.id" :label="row.label" :on-answer="answer" />
    </ul>
  </div>
</template>
