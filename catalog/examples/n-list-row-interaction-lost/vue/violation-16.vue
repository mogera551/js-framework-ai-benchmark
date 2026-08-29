<!-- VIOLATION 16 of n-list-row-interaction-lost (vue) — the rows are painted by hand into a container that is emptied first.
     The change throws the row that was holding the focus away and builds a new
     one, so the interaction the row was holding goes with it. -->
<script lang="ts">
export type Item = { id: string; label: string };

export const build = (item: Item): HTMLLIElement => {
  const li = document.createElement('li');
  const input = document.createElement('input');
  input.setAttribute('data-field', '');
  input.setAttribute('data-for', item.id);
  input.setAttribute('data-variant', '16');
  li.appendChild(input);
  return li;
};
</script>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';

const props = defineProps<{ items: Item[] }>();

const box = ref<HTMLUListElement | null>(null);

const paint = () => {
  const ul = box.value;
  if (!ul) return;
  ul.textContent = '';                  // and everything the rows held with it
  for (const item of props.items) ul.appendChild(build(item));
};

onMounted(paint);
watch(() => props.items, paint, { flush: 'post' });
</script>

<template><ul ref="box" /></template>
