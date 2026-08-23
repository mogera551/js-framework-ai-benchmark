<!-- REFERENCE 05 of n-list-row-interaction-lost (vue) — the row type alternates between two components that render the same thing.
     The row keeps its identity across the change, so the field that had the
     focus still has it after an item is inserted in front of it. -->
<script lang="ts">
export type Item = { id: string; label: string };
</script>

<script setup lang="ts">
import { computed } from 'vue';
import RowEven from './RowEven.vue';
import RowOdd from './RowOdd.vue';

const props = defineProps<{ items: Item[] }>();
void props;
</script>

<template>
  <ul>
    <RowEven v-for="item in items" :key="item.id" :id="item.id" />
  </ul>
</template>
