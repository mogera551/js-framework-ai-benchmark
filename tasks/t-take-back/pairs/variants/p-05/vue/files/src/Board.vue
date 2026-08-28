<!-- The board for vue, with taking back. -->
<script setup lang="ts">
import { computed, ref } from 'vue';
import { add, empty, remove, rename, turn, type Board } from './lib/board';
import { begin, canUndo, did, redo, undo, type History } from './lib/history';

const history = ref<History>(begin(empty()));
const fresh = ref('');
const status = ref('');

const board = computed(() => history.value.now);

const writeFresh = (e: Event) => { fresh.value = (e.target as HTMLInputElement).value; };

const change = (how: (b: Board) => Board) => {
  history.value = did(history.value, how(history.value.now));
  status.value = '';
};

const takeBack = () => {
  if (!canUndo(history.value)) { status.value = 'nothing to take back'; return; }
  status.value = '';
  history.value = undo(history.value);
};

const doAgain = () => { history.value = redo(history.value); };
</script>

<template>
  <div data-app>
    <input data-new :value="fresh" @input="writeFresh" />
    <button data-add @click="change((b) => add(b, fresh))">Add</button>
    <button data-undo @click="takeBack">Take back</button>
    <button data-redo @click="doAgain">Do again</button>
    <span data-status>{{ status }}</span>
    <ul>
      <li data-card v-for="card in board.cards" :key="card.id">
        <span data-text>{{ card.text }}</span>
        <span data-over v-if="card.over">turned</span>
        <button data-rename @click="change((b) => rename(b, card.id, fresh))">Rename</button>
        <button data-turn @click="change((b) => turn(b, card.id))">Turn</button>
        <button data-remove @click="change((b) => remove(b, card.id))">Take off</button>
      </li>
    </ul>
  </div>
</template>
