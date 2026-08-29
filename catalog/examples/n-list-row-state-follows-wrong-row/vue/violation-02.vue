<!-- VIOLATION 02 of n-list-row-state-follows-wrong-row (vue) — there is no key at all, so Vue falls back to position.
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
    <NoteRow v-for="item in items" :label="item.label" />
  </ul>
</template>
