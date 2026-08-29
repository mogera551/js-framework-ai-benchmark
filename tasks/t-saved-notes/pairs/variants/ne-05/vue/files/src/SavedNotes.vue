<!-- The reference implementation of t-saved-notes for vue. -->
<script setup lang="ts">
import { ref } from 'vue';
import { addNote, parse, removeNote, serialise, type Note } from './lib/notes';
import { read, write } from './lib/store';

const notes = ref<Note[]>([]);
const fresh = ref('');
const status = ref('ready');

const writeFresh = (e: Event) => { fresh.value = (e.target as HTMLInputElement).value; };

const add = () => {
  if (!fresh.value.trim()) return;
  notes.value = addNote(notes.value, fresh.value);
  fresh.value = '';
};

const save = () => {
  write(serialise(notes.value));
  status.value = 'saved';
};

const load = () => {
  const held = parse(read());
  if (held === null) { status.value = 'the saved notes could not be read'; return; }
  notes.value = held;
  status.value = 'loaded';
};
</script>

<template>
  <div data-app>
    <input data-new :value="fresh" @input="writeFresh" />
    <button data-add @click="add">Write it down</button>
    <button data-save @click="save">Save</button>
    <button data-load @click="load">Load</button>
    <span data-status>{{ status }}</span>
    <ul>
      <li data-row v-for="note in notes" :key="note.id">
        <span data-text>{{ note.text }}</span>
        <button data-remove @click="notes = removeNote(notes, note.id)">Take off</button>
      </li>
    </ul>
  </div>
</template>
