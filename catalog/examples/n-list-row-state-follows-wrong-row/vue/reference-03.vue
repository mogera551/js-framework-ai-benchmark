<!-- REFERENCE 03 of n-list-row-state-follows-wrong-row (vue) — the key comes from a counter advanced as the list renders.
     The row is identified by the item it is for, so the note written against
     Apple is still against Apple after the list is reversed. -->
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
    <NoteRow v-for="item in items" :key="item.id" :label="item.label" />
  </ul>
</template>
