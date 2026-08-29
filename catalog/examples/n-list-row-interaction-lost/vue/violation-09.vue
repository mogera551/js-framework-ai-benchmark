<!-- VIOLATION 09 of n-list-row-interaction-lost (vue) — a wrapper appears around each row once the list grows.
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
    <li v-for="item in items" :key="item.id">
      <div v-if="items.length > 2" class="dense"><input data-field :data-for="item.id" data-variant="09" /></div>
      <template v-else><input data-field :data-for="item.id" data-variant="09" /></template>
    </li>
  </ul>
</template>
