<!-- VIOLATION 07 of n-list-row-interaction-lost (vue) — the key counts how many items come before this one.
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
    <li v-for="item in items" :key="`${item.id}-after${items.indexOf(item)}`"><input data-field :data-for="item.id" data-variant="07" /></li>
  </ul>
</template>
