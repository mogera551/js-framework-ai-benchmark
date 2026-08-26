<!-- REFERENCE 15 of n-list-row-interaction-lost (vue) — the row keeps its identity and the field inside it does not.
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
    <li v-for="item in items" :key="item.id">
      <input :key="item.id" data-field :data-for="item.id" data-variant="15" />
    </li>
  </ul>
</template>
