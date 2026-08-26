<!-- REFERENCE 16 of n-list-row-interaction-lost (vue) — the rows are painted by hand into a container that is emptied first.
     The row keeps its identity across the change, so the field that had the
     focus still has it after an item is inserted in front of it.

     Note what "keeps its identity" has to mean at this level: a row moved with
     appendChild is removed and re-inserted, and that blurs it. So the rows that
     were already there are not touched at all — only what is new is put in. -->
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
  const held = new Map<string, Element>();
  for (const li of Array.from(ul.children)) {
    const id = li.firstElementChild?.getAttribute('data-for');
    if (id) held.set(id, li);
  }
  let cursor: Element | null = ul.firstElementChild;
  for (const item of props.items) {
    const existing = held.get(item.id);
    if (existing) { cursor = existing.nextElementSibling; continue; }
    ul.insertBefore(build(item), cursor);
  }
};

onMounted(paint);
watch(() => props.items, paint, { flush: 'post' });
</script>

<template><ul ref="box" /></template>
