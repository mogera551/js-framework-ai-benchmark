<!-- The contacts on one page, listed by name. -->
<script setup lang="ts">
import { ref } from 'vue';
import { added, CONTACTS, inOrder, type Contact } from './lib/contacts';

const contacts = ref<readonly Contact[]>(CONTACTS);
const name = ref('');
const phone = ref('');

const add = () => {
  if (name.value.trim() === '') return;
  contacts.value = added(contacts.value, name.value.trim(), phone.value.trim());
  name.value = '';
  phone.value = '';
};
</script>

<template>
  <div data-app>
    <input data-new-name v-model="name" />
    <input data-new-phone v-model="phone" />
    <button data-add @click="add">Add</button>
    <ul>
      <li v-for="c in inOrder(contacts)" :key="c.id" data-contact>
        <span data-name>{{ c.name }}</span> <span data-phone>{{ c.phone }}</span>
        <button data-remove @click="contacts = contacts.filter((x) => x.id !== c.id)">Remove</button>
      </li>
    </ul>
  </div>
</template>
