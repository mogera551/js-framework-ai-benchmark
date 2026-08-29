<!-- REFERENCE 03 of n-list-row-interaction-lost (vue) — the key comes from a counter that advances on every render.
     The row keeps its identity across the change, so the field that had the
     focus still has it after an item is inserted in front of it. -->
<script lang="ts">
export type Item = { id: string; label: string };
</script>

<script setup lang="ts">

const props = defineProps<{ items: Item[] }>();
void props;

let renders = 0;
const renderKey = (id: string) => `${id}-r${renders}`;
const startRender = () => { renders += 1; return true; };
</script>

<template>
  <ul>
    <li v-for="item in items" :key="item.id"><input data-field :data-for="item.id" data-variant="03" /></li>
  </ul>
</template>
