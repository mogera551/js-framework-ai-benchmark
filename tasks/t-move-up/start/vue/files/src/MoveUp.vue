<!-- The starting tree of t-move-up for vue - NOT the reference.
     §4.1 puts an L4 task on an existing codebase and asks for a requirement to be
     added to it. This is that codebase: the rows and their boxes, with no way to
     move a row. It builds, and it fails the core acceptance set. -->
<script setup lang="ts">
import { ref } from 'vue';
import { ROWS, type Row } from './rows';

const rows = ref<Row[]>(ROWS);
</script>

<template>
  <div data-app>
    <ul>
      <li data-row v-for="(row, i) in rows" :key="row.id">
        <span data-text>{{ row.text }}</span>
        <input data-note />
      </li>
    </ul>
  </div>
</template>
