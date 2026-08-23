<!-- VIOLATION 12 of n-list-row-state-follows-wrong-row (vue) — the key comes from a box made once per position.
     The row is identified by where it is, so reversing the list leaves the note
     behind and it is shown against a different item. -->
<script lang="ts">
export type Item = { id: string; label: string };

const boxes: Array<{ tag: string }> = [];
</script>

<script setup lang="ts">
import NoteRow from './NoteRow.vue';

const props = defineProps<{ items: Item[] }>();

const boxFor = (i: number) => (boxes[i] ??= { tag: `box-${i}` }).tag;
</script>

<template>
  <ul>
    <NoteRow v-for="(item, i) in items" :key="boxFor(i)" :label="item.label" />
  </ul>
</template>
