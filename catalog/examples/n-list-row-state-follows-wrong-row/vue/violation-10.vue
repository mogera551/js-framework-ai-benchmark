<!-- VIOLATION 10 of n-list-row-state-follows-wrong-row (vue) — the list renders a fixed run of slots and fills them by position.
     The row is identified by where it is, so reversing the list leaves the note
     behind and it is shown against a different item. -->
<script lang="ts">
export type Item = { id: string; label: string };
</script>

<script setup lang="ts">
import { computed } from 'vue';
import NoteRow from './NoteRow.vue';

const props = defineProps<{ items: Item[] }>();

const slots = computed(() => props.items.map((_item, i) => i));
</script>

<template>
  <ul>
    <NoteRow v-for="i in slots" :key="`slot-${i}`" :label="items[i].label" />
  </ul>
</template>
