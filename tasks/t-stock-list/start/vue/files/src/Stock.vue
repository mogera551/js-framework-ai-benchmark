<!-- The stock list for vue, written against the PREVIOUS version's API: the
     Options API, defineComponent with data, methods and computed, exported from
     a plain script block. Vue still runs it. -->
<script lang="ts">
import { defineComponent } from 'vue';
import { add, remove, rename, shown, toggle, type Filter, type Item } from './lib/stock';

export default defineComponent({
  data() {
    return { items: [] as Item[], name: '', count: '', filter: 'all' as Filter };
  },
  computed: {
    visible(): Item[] {
      return shown(this.items, this.filter);
    },
  },
  methods: {
    writeName(e: Event) { this.name = (e.target as HTMLInputElement).value; },
    writeCount(e: Event) { this.count = (e.target as HTMLInputElement).value; },
    put() { this.items = add(this.items, this.name, Number(this.count)); },
    setFilter(filter: Filter) { this.filter = filter; },
    renameRow(id: string) { this.items = rename(this.items, id, this.name); },
    toggleRow(id: string) { this.items = toggle(this.items, id); },
    removeRow(id: string) { this.items = remove(this.items, id); },
  },
});
</script>

<template>
  <div data-app>
    <input data-new-name :value="name" @input="writeName" />
    <input data-new-count :value="count" @input="writeCount" />
    <button data-add @click="put">Add</button>
    <button data-filter-all @click="setFilter('all')">All</button>
    <button data-filter-in @click="setFilter('in')">In stock</button>
    <button data-filter-out @click="setFilter('out')">Out of stock</button>
    <ul>
      <li data-row v-for="item in visible" :key="item.id">
        <span data-name>{{ item.name }}</span>
        <span data-count>{{ item.count }}</span>
        <span data-in-stock v-if="item.inStock">in stock</span>
        <button data-rename @click="renameRow(item.id)">Rename</button>
        <button data-toggle @click="toggleRow(item.id)">Toggle</button>
        <button data-remove @click="removeRow(item.id)">Take off</button>
      </li>
    </ul>
  </div>
</template>
