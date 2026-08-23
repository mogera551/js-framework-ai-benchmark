<!-- VIOLATION 04 of n-list-row-state-follows-wrong-row (vue) — the key is the item position in a copy of the list.
     The row is identified by where it is, so reversing the list leaves the note
     behind and it is shown against a different item. -->
<script lang="ts">
export type Item = { id: string; label: string };
</script>

<script setup lang="ts">
import NoteRow from './NoteRow.vue';

const props = defineProps<{ items: Item[] }>();

const positionIn = (item: Item) => props.items.slice().indexOf(item);
</script>

<template>
  <ul>
    <NoteRow v-for="item in items" :key="positionIn(item)" :label="item.label" />
  </ul>
</template>
