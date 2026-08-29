<!-- VIOLATION 11 of n-list-row-state-follows-wrong-row (vue) — the key is the index dressed up as a string.
     The row is identified by where it is, so reversing the list leaves the note
     behind and it is shown against a different item. -->
<script lang="ts">
export type Item = { id: string; label: string };
</script>

<script setup lang="ts">
import NoteRow from './NoteRow.vue';

const props = defineProps<{ items: Item[] }>();
</script>

<template>
  <ul>
    <NoteRow v-for="(item, i) in items" :key="`row-${i.toString(36)}`" :label="item.label" />
  </ul>
</template>
