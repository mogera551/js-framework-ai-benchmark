<!-- REFERENCE 10 of n-list-row-state-follows-wrong-row (vue) — the list renders a fixed run of slots and fills them by position.
     The row is identified by the item it is for, so the note written against
     Apple is still against Apple after the list is reversed. -->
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
    <NoteRow v-for="i in slots" :key="items[i].id" :label="items[i].label" />
  </ul>
</template>
