<!-- VIOLATION 05 of n-list-row-state-follows-wrong-row (vue) — the note lives in the DOM node Vue keeps at that position.
     The row is identified by where it is, so reversing the list leaves the note
     behind and it is shown against a different item. -->
<script lang="ts">
export type Item = { id: string; label: string };
</script>

<script setup lang="ts">
import RowBare from './RowBare.vue';

const props = defineProps<{ items: Item[] }>();
</script>

<template>
  <ul>
    <RowBare v-for="(item, i) in items" :key="i" :label="item.label" />
  </ul>
</template>
