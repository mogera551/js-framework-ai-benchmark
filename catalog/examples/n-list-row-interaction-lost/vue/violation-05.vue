<!-- VIOLATION 05 of n-list-row-interaction-lost (vue) — the row type alternates between two components that render the same thing.
     Inserting one item at the front rebuilds the row, and the interaction state
     it was holding — here the focus — goes with it. -->
<script lang="ts">
export type Item = { id: string; label: string };
</script>

<script setup lang="ts">
import { computed } from 'vue';
import RowEven from './RowEven.vue';
import RowOdd from './RowOdd.vue';

const props = defineProps<{ items: Item[] }>();
void props;

const rowType = computed(() => (props.items.length % 2 === 0 ? RowEven : RowOdd));
</script>

<template>
  <ul>
    <component :is="rowType" v-for="item in items" :key="item.id" :id="item.id" />
  </ul>
</template>
