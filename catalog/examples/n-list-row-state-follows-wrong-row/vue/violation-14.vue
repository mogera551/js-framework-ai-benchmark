<!-- VIOLATION 14 of n-list-row-state-follows-wrong-row (vue) — the key is looked up from a map that turns an id back into a position.
     The row is identified by where it is, so reversing the list leaves the note
     behind and it is shown against a different item. -->
<script lang="ts">
export type Item = { id: string; label: string };
</script>

<script setup lang="ts">
import { computed } from 'vue';
import NoteRow from './NoteRow.vue';

const props = defineProps<{ items: Item[] }>();

const position = computed(() => new Map(props.items.map((it, i) => [it.id, i])));
</script>

<template>
  <ul>
    <NoteRow v-for="item in items" :key="position.get(item.id)" :label="item.label" />
  </ul>
</template>
