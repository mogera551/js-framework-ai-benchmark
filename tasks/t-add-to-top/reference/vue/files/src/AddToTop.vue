<!-- The reference implementation of t-add-to-top for vue.
     A row is identified by its own id and nothing else (:key="word.id"), so adding a word
     at the front inserts one row and disturbs none of the others. Whatever a row
     was holding — the focus, what had been typed and not submitted — it is still
     holding. -->
<script setup lang="ts">
import { ref } from 'vue';
import { WORDS, type Word } from './words';

const words = ref<Word[]>(WORDS);
let made = 0;

const addToTop = () => {
  made += 1;
  words.value = [{ id: `n${made}`, text: `New ${made}` }, ...words.value];
};
</script>

<template>
  <div data-app>
    <button data-add @click="addToTop">Add to top</button>
    <ul>
      <li data-row v-for="word in words" :key="word.id">
        <span data-word>{{ word.text }}</span>
        <input data-note />
      </li>
    </ul>
  </div>
</template>
