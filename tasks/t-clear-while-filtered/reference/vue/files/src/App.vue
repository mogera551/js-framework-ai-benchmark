<script setup lang="ts">
import { ref } from 'vue';
import { clearCompleted, createState, setFilter, toggleTodo, type Filter, type State } from './lib/store';
import { visibleTodos } from './lib/filter';

const state = ref<State>(createState());
const filters: Filter[] = ['all', 'active', 'done'];
</script>

<template>
  <div data-app>
    <button v-for="f in filters" :key="f" data-filter :data-filter-name="f" @click="state = setFilter(state, f)">{{ f }}</button>
    <button data-clear @click="state = clearCompleted(state)">Clear completed</button>
    <ul>
      <li v-for="t in visibleTodos(state)" :key="t.id" data-row :data-row-id="t.id">
        <input type="checkbox" data-done :checked="t.done" @change="state = toggleTodo(state, t.id)" />
        <span data-text>{{ t.text }}</span>
      </li>
    </ul>
  </div>
</template>
