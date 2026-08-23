<!-- VIOLATION 11 of n-list-row-interaction-lost (vue) — the list is rendered from one of two branches chosen by its length.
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
  <section v-if="items.length > 2">
    <ul><li v-for="item in items" :key="item.id"><input data-field :data-for="item.id" data-variant="11" /></li></ul>
  </section>
  <ul v-else><li v-for="item in items" :key="item.id"><input data-field :data-for="item.id" data-variant="11" /></li></ul>
</template>
