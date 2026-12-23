<!-- The reference implementation of t-member-table for vue. -->
<script setup lang="ts">
import { computed, ref } from 'vue';
import { MEMBERS } from './lib/members';

type Column = 'name' | 'town' | 'joined';
const COLUMNS: [Column, string][] = [['name', 'Name'], ['town', 'Town'], ['joined', 'Joined']];

const typed = ref('');
const by = ref<Column | null>(null);
const down = ref(false);

const sort = (column: Column) => {
  down.value = column === by.value && !down.value;
  by.value = column;
};

const shown = computed(() => {
  const wanted = typed.value.trim().toLowerCase();
  const found = MEMBERS.filter((m) => m.name.toLowerCase().includes(wanted) || m.town.toLowerCase().includes(wanted));
  const column = by.value;
  const way = down.value ? -1 : 1;
  return column ? found.sort((a, b) => (a[column] < b[column] ? -1 : a[column] > b[column] ? 1 : 0) * way) : found;
});
</script>

<template>
  <div data-app>
    <input data-search v-model="typed" />
    <table>
      <thead>
        <tr>
          <th v-for="[column, title] in COLUMNS" :key="column">
            <button :data-heading="column" @click="sort(column)">
              {{ title }} <span data-way>{{ column !== by ? '' : down ? 'down' : 'up' }}</span>
            </button>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="m in shown" :key="m.id" data-member>
          <td data-name>{{ m.name }}</td>
          <td data-town>{{ m.town }}</td>
          <td data-joined>{{ m.joined }}</td>
        </tr>
      </tbody>
    </table>
    <p data-count>{{ shown.length }} of {{ MEMBERS.length }} members</p>
    <p v-if="shown.length === 0" data-none>no member matches</p>
  </div>
</template>
