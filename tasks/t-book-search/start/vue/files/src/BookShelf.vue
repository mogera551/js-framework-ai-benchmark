<!-- The library's shelf: every book, asked of the service when the page opens, each
     with its star. A star is changed once the service has answered. -->
<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { search, star, type Book } from './lib/api';

const state = ref<'loading' | 'ready' | 'failed'>('loading');
const books = ref<Book[]>([]);

onMounted(() => {
  search('').then((found) => { books.value = found; state.value = 'ready'; }, () => { state.value = 'failed'; });
});

const toggle = (b: Book) => {
  const starred = !b.starred;
  star(b.id, starred).then(() => { books.value = books.value.map((x) => (x.id === b.id ? { ...x, starred } : x)); });
};
</script>

<template>
  <div data-app>
    <p data-state>{{ state }}</p>
    <ul>
      <li v-for="b in books" :key="b.id" data-book>
        <span data-title>{{ b.title }}</span>
        <span data-star-state>{{ b.starred ? 'starred' : 'not starred' }}</span>
        <button data-star @click="toggle(b)">Star</button>
      </li>
    </ul>
  </div>
</template>
