<!-- VIOLATION 10 of n-list-row-interaction-lost (vue) — the container element changes when the list grows.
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
  <ol v-if="items.length > 2"><li v-for="item in items" :key="item.id"><input data-field :data-for="item.id" data-variant="10" /></li></ol>
  <ul v-else><li v-for="item in items" :key="item.id"><input data-field :data-for="item.id" data-variant="10" /></li></ul>
</template>
