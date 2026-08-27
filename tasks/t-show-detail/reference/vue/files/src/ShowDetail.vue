<!-- The reference implementation of t-show-detail for vue.
     The rows are identified by the item's own id (:key="item.id"), so a row that is open
     stays with its item however the list is filtered or an item is marked done. -->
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
      <Row v-for="(item, i) in shown" :key="item.id" :item="item" @toggle="toggle(item.id)" />
    </ul>
  </div>
</template>
