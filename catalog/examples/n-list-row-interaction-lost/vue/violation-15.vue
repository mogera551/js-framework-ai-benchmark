<!-- VIOLATION 15 of n-list-row-interaction-lost (vue) — the row keeps its identity and the field inside it does not.
     The change throws the field that was holding the focus away and builds a
     new one, so the interaction it was holding goes with it. -->
<script lang="ts">
export type Item = { id: string; label: string };
</script>

<script setup lang="ts">

const props = defineProps<{ items: Item[] }>();
void props;
</script>

<template>
  <ul>
    <li v-for="(item, i) in items" :key="item.id">
      <!-- the row is keyed right; the field inside it is keyed on where the row sits -->
      <input :key="i" data-field :data-for="item.id" data-variant="15" />
    </li>
  </ul>
</template>
