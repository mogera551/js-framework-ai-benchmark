<!-- REFERENCE 14 of n-list-row-interaction-lost (vue) — the key records whether the list is currently even or odd.
     The row keeps its identity across the change, so the field that had the
     focus still has it after an item is inserted in front of it. -->
<script lang="ts">
export type Item = { id: string; label: string };
</script>

<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{ items: Item[] }>();
void props;
</script>

<template>
  <ul>
    <li v-for="item in items" :key="item.id"><input data-field :data-for="item.id" data-variant="14" /></li>
  </ul>
</template>
