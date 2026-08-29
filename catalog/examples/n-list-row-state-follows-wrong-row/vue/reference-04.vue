<!-- REFERENCE 04 of n-list-row-state-follows-wrong-row (vue) — the key is the item position in a copy of the list.
     The row is identified by the item it is for, so the note written against
     Apple is still against Apple after the list is reversed. -->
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
    <NoteRow v-for="item in items" :key="item.id" :label="item.label" />
  </ul>
</template>
