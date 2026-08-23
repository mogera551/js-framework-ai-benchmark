<!-- REFERENCE 04 of n-list-row-interaction-lost (vue) — the row component object is rebuilt on every render.
     The row keeps its identity across the change, so the field that had the
     focus still has it after an item is inserted in front of it. -->
<script lang="ts">
export type Item = { id: string; label: string };
</script>

<script setup lang="ts">
import { h } from 'vue';

const props = defineProps<{ items: Item[] }>();
void props;

const stableRowType = {
  props: { id: String },
  render(this: { id: string }) {
    return h('li', [h('input', { 'data-field': '', 'data-for': this.id, 'data-variant': '04' })]);
  },
};
</script>

<template>
  <ul>
    <component :is="stableRowType" v-for="item in items" :key="item.id" :id="item.id" />
  </ul>
</template>
