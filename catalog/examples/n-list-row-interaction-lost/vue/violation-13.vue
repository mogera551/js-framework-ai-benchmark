<!-- VIOLATION 13 of n-list-row-interaction-lost (vue) — the key is scoped to whatever is first in the list.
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
    <li v-for="item in items" :key="`${item.id}-under-${items[0].id}`"><input data-field :data-for="item.id" data-variant="13" /></li>
  </ul>
</template>
