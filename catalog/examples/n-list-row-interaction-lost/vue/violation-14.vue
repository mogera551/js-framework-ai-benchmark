<!-- VIOLATION 14 of n-list-row-interaction-lost (vue) — the key records whether the list is currently even or odd.
     Inserting one item at the front rebuilds the row, and the interaction state
     it was holding — here the focus — goes with it. -->
<script lang="ts">
export type Item = { id: string; label: string };
</script>

<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{ items: Item[] }>();
void props;

const parity = computed(() => (props.items.length % 2 === 0 ? 'even' : 'odd'));
</script>

<template>
  <ul>
    <li v-for="item in items" :key="`${item.id}-${parity}`"><input data-field :data-for="item.id" data-variant="14" /></li>
  </ul>
</template>
