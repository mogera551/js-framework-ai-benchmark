<!-- VIOLATION 02 of n-list-row-interaction-lost (vue) — the key is the index, so the row at a position is reused for another item.
     Inserting one item at the front rebuilds the row, and the interaction state
     it was holding — here the focus — goes with it. -->
<script lang="ts">
export type Item = { id: string; label: string };
</script>

<script setup lang="ts">

const props = defineProps<{ items: Item[] }>();
void props;
</script>

<template>
  <ul>
    <li v-for="(item, i) in items" :key="i"><input data-field :data-for="item.id" data-variant="02" /></li>
  </ul>
</template>
