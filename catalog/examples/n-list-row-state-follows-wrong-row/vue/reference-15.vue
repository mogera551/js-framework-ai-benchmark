<!-- REFERENCE 15 of n-list-row-state-follows-wrong-row (vue) — the note is looked up by id, in a copy of the list taken when the view was first built.
     The row is identified by the item it is for, so the note written against
     Apple is still against Apple after the list is reversed. -->
<script lang="ts">
export type Item = { id: string; label: string };
</script>

<script setup lang="ts">
import { computed, ref } from 'vue';

const props = defineProps<{ items: Item[] }>();

const notes = ref<Record<string, string>>({});
const order = computed(() => props.items.map((i) => i.id));

const write = (i: number, e: Event) => {
  notes.value = { ...notes.value, [order.value[i]]: (e.target as HTMLInputElement).value };
};
</script>

<template>
  <ul>
    <li v-for="(item, i) in items" :key="item.id">
      <span data-label>{{ item.label }}</span>
      <input data-note :value="notes[order[i]] ?? ''" @input="(e) => write(i, e)" />
    </li>
  </ul>
</template>
