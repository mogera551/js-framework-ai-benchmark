<!-- NOT A DELIVERABLE. The negative control for t-mark-done in vue: the list is
     re-numbered every time it changes, so every row is given a NEW ID and every
     row is thrown away and made again. Nothing else is changed. The note somebody
     was writing goes with the row, and so does their place in it. That is
     n-list-row-interaction-lost exactly. -->
<script setup lang="ts">
import { ref } from 'vue';
import { ITEMS, sorted, type Item } from './items';

const items = ref<Item[]>(sorted(ITEMS));

const toggle = (id: string) => {
  const next = items.value.map((it) => (it.id === id ? { ...it, done: !it.done } : it));
  items.value = sorted(next).map((it, i) => ({ ...it, id: `row-${i}` }));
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
