<!-- NOT A DELIVERABLE. The negative control for t-two-field-form in vue. -->
<script setup lang="ts">
import { ref } from 'vue';

const OK_QUANTITY = /^[1-9][0-9]*$/;

const name = ref('');
const quantity = ref('');
const canAdd = ref(false);
const items = ref<string[]>([]);

const writeName = (value: string) => {
  name.value = value;
  canAdd.value = value.trim() !== '' && OK_QUANTITY.test(quantity.value.trim());
};

const add = () => {
  items.value = [...items.value, `${name.value.trim()} x${quantity.value.trim()}`];
  name.value = '';
  quantity.value = '';
};
</script>

<template>
  <div data-app>
    <input data-name :value="name" @input="writeName(($event.target as HTMLInputElement).value)" />
    <input data-quantity :value="quantity" @input="quantity = ($event.target as HTMLInputElement).value" />
    <button data-add :disabled="!canAdd" @click="add">Add</button>
    <ul>
      <li v-for="(item, i) in items" :key="i" data-row><span data-label>{{ item }}</span></li>
    </ul>
  </div>
</template>
