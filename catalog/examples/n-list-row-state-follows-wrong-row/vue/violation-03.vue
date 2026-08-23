<!-- VIOLATION 03 of n-list-row-state-follows-wrong-row (vue) — the key comes from a counter advanced as the list renders.
     The row is identified by where it is, so reversing the list leaves the note
     behind and it is shown against a different item. -->
<script lang="ts">
export type Item = { id: string; label: string };
</script>

<script setup lang="ts">
import NoteRow from './NoteRow.vue';

const props = defineProps<{ items: Item[] }>();

let n = 0;
// Advances once per row and wraps, which is the index by another name.
const nextKey = () => (n++) % props.items.length;
</script>

<template>
  <ul>
    <NoteRow v-for="item in items" :key="nextKey()" :label="item.label" />
  </ul>
</template>
