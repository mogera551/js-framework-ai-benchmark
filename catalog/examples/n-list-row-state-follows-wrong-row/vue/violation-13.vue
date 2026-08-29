<!-- VIOLATION 13 of n-list-row-state-follows-wrong-row (vue) — the notes arrive through provide and inject, read by index.
     The row is identified by where it is, so reversing the list leaves the note
     behind and it is shown against a different item. -->
<script lang="ts">
export type Item = { id: string; label: string };
</script>

<script setup lang="ts">
import { provide, ref } from 'vue';
import RowInject from './RowInject.vue';

const props = defineProps<{ items: Item[] }>();

const byPosition = ref<string[]>([]);
provide('notes', {
  read: (where: { index: number; id: string }) => byPosition.value[where.index] ?? '',
  write: (where: { index: number; id: string }, value: string) => {
    byPosition.value[where.index] = value;
  },
});
</script>

<template>
  <ul>
    <RowInject
      v-for="(item, i) in items"
      :key="item.id"
      :label="item.label"
      :index="i"
      :id="item.id"
    />
  </ul>
</template>
