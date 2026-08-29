<!-- The reference implementation of t-mark-done for vue.
     A row is identified by its item's own id, and that id is not touched when the
     list changes. Marking one item done re-sorts the list and moves nodes; it does
     not rebuild them, so a note somebody is part-way through writing is still
     there, with the caret where they left it. -->
<script setup lang="ts">
import { ref } from 'vue';
import { ITEMS, sorted, type Item } from './items';

const items = ref<Item[]>(sorted(ITEMS));

const toggle = (id: string) => {
  const next = items.value.map((it) => (it.id === id ? { ...it, done: !it.done } : it));
  items.value = sorted(next);
};
</script>

<template>
  <div data-app>
    <ul>
      <li data-row v-for="item in items" :key="item.id">
        <span data-text>{{ item.text }}</span>
        <input data-note />
        <button data-toggle @click="toggle(item.id)">{{ item.done ? 'Undo' : 'Done' }}</button>
      </li>
    </ul>
  </div>
</template>
