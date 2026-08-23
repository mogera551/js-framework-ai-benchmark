<!-- REFERENCE 07 of n-list-row-interaction-lost (vue) — the key counts how many items come before this one.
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
  <ul>
    <li v-for="item in items" :key="item.id"><input data-field :data-for="item.id" data-variant="07" /></li>
  </ul>
</template>
