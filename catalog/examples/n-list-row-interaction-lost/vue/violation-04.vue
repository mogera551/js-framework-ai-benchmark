<!-- VIOLATION 04 of n-list-row-interaction-lost (vue) — the row component object is rebuilt on every render.
     Inserting one item at the front rebuilds the row, and the interaction state
     it was holding — here the focus — goes with it. -->
<script lang="ts">
export type Item = { id: string; label: string };
</script>

<script setup lang="ts">
import { h } from 'vue';

const props = defineProps<{ items: Item[] }>();
void props;

// A fresh component object every render, so Vue treats each row as a
// different kind of thing and rebuilds it.
const rowType = () => ({
  props: { id: String },
  render(this: { id: string }) {
    return h('li', [h('input', { 'data-field': '', 'data-for': this.id, 'data-variant': '04' })]);
  },
});
</script>

<template>
  <ul>
    <component :is="rowType()" v-for="item in items" :key="item.id" :id="item.id" />
  </ul>
</template>
