<!-- VIOLATION 12 of n-list-row-interaction-lost (vue) — the key carries a render count kept in a box.
     Inserting one item at the front rebuilds the row, and the interaction state
     it was holding — here the focus — goes with it. -->
<script lang="ts">
export type Item = { id: string; label: string };
</script>

<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{ items: Item[] }>();
void props;

let renders = 0;
const version = computed(() => { void props.items; renders += 1; return renders; });
const stamp = (id: string) => `${id}-${version.value}`;
</script>

<template>
  <ul>
    <li v-for="item in items" :key="stamp(item.id)"><input data-field :data-for="item.id" data-variant="12" /></li>
  </ul>
</template>
