<!-- REFERENCE 05 of n-list-row-state-follows-wrong-row (vue) — the note lives in the DOM node Vue keeps at that position.
     The row is identified by the item it is for, so the note written against
     Apple is still against Apple after the list is reversed. -->
<script lang="ts">
export type Item = { id: string; label: string };
</script>

<script setup lang="ts">
import RowBare from './RowBare.vue';

const props = defineProps<{ items: Item[] }>();
</script>

<template>
  <ul>
    <RowBare v-for="item in items" :key="item.id" :label="item.label" />
  </ul>
</template>
