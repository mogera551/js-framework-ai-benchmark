<!-- The board for vue. -->
<script setup lang="ts">
import { ref } from 'vue';
import { add, empty, remove, rename, turn, type Board } from './lib/board';

const board = ref<Board>(empty());
const fresh = ref('');

const writeFresh = (e: Event) => { fresh.value = (e.target as HTMLInputElement).value; };
</script>

<template>
  <div data-app>
    <input data-new :value="fresh" @input="writeFresh" />
    <button data-add @click="board = add(board, fresh)">Add</button>
    <span data-status></span>
    <ul>
      <li data-card v-for="card in board.cards" :key="card.id">
        <span data-text>{{ card.text }}</span>
        <span data-over v-if="card.over">turned</span>
        <button data-rename @click="board = rename(board, card.id, fresh)">Rename</button>
        <button data-turn @click="board = turn(board, card.id)">Turn</button>
        <button data-remove @click="board = remove(board, card.id)">Take off</button>
      </li>
    </ul>
  </div>
</template>
