<!-- NOT A DELIVERABLE. The negative control for t-show-detail in vue: the rows
     are identified by their POSITION (:key="i") and nothing else is changed. The
     framework is told the row at that position is the same row it was, so it keeps
     the row component and hands it a different item. What was open moves to
     whatever ends up at that position. That is
     n-list-row-state-follows-wrong-row exactly. -->
<script setup lang="ts">
import { computed, ref } from 'vue';
import { ITEMS, type Item, type Which } from './items';
import Row from './Row.vue';

const items = ref<Item[]>(ITEMS);
const which = ref<Which>('all');

const shown = computed(() =>
  items.value.filter((it) => which.value === 'all' || (which.value === 'done') === it.done));

const toggle = (id: string) => {
  items.value = items.value.map((it) => (it.id === id ? { ...it, done: !it.done } : it));
};
</script>

<template>
  <div data-app>
    <button v-for="id in (['all', 'active', 'done'] as Which[])" :key="id"
            data-filter :data-filter-id="id" @click="which = id">{{ id }}</button>
    <ul>
      <Row v-for="(item, i) in shown" :key="i" :item="item" @toggle="toggle(item.id)" />
    </ul>
  </div>
</template>
