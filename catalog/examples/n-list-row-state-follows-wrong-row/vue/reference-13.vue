<!-- REFERENCE 13 of n-list-row-state-follows-wrong-row (vue) — the notes arrive through provide and inject, read by index.
     The row is identified by the item it is for, so the note written against
     Apple is still against Apple after the list is reversed. -->
<script lang="ts">
export type Item = { id: string; label: string };
</script>

<script setup lang="ts">
import { provide, ref } from 'vue';
import RowInject from './RowInject.vue';

const props = defineProps<{ items: Item[] }>();

const byId = ref<Record<string, string>>({});
provide('notes', {
  read: (where: { index: number; id: string }) => byId.value[where.id] ?? '',
  write: (where: { index: number; id: string }, value: string) => {
    byId.value[where.id] = value;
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
