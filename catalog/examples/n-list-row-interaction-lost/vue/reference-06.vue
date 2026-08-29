<!-- REFERENCE 06 of n-list-row-interaction-lost (vue) — a key on the container changes, so everything inside it is rebuilt.
     The row keeps its identity across the change, so the field that had the
     focus still has it after an item is inserted in front of it. -->
<script lang="ts">
export type Item = { id: string; label: string };
</script>

<script setup lang="ts">

const props = defineProps<{ items: Item[] }>();
void props;
</script>

<template>
  <ul :key="'list'">
    <li v-for="item in items" :key="item.id"><input data-field :data-for="item.id" data-variant="06" /></li>
  </ul>
</template>
