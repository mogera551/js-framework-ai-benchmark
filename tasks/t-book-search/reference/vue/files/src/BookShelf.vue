<!-- The reference implementation of t-book-search for vue. Every rule about an answer
     that can arrive at the wrong moment is in src/lib/shelf.ts; the component renders
     the view it hands over and passes the reader's actions in. -->
<script setup lang="ts">
import { onMounted, shallowRef } from 'vue';
import { createShelf, OPENING, type View } from './lib/shelf';

const view = shallowRef<View>(OPENING);
const shelf = createShelf((v) => { view.value = v; });

onMounted(() => shelf.open());

const onSearch = (e: Event) => shelf.search((e.target as HTMLInputElement).value);
</script>

<template>
  <div data-app>
    <input data-search @input="onSearch" />
    <p data-state>{{ view.state }}</p>
    <button v-if="view.state === 'failed'" data-retry @click="shelf.retry()">Retry</button>
    <ul>
      <li v-for="r in view.rows" :key="r.id" data-book>
        <span data-title>{{ r.title }}</span>
        <span data-star-state>{{ r.starred ? 'starred' : 'not starred' }}</span>
        <button data-star @click="shelf.toggleStar(r.id)">Star</button>
        <button data-remove @click="shelf.remove(r.id)">Remove</button>
      </li>
    </ul>
  </div>
</template>
