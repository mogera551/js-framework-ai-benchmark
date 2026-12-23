<!-- The contacts on one page, listed by name, one of them editable at a time. -->
<script setup lang="ts">
import { ref } from 'vue';
import { added, CONTACTS, inOrder, type Contact } from './lib/contacts';

const contacts = ref<readonly Contact[]>(CONTACTS);
const name = ref('');
const phone = ref('');
const edit = ref<Contact | null>(null);
const said = ref('');

const add = () => {
  if (name.value.trim() === '') return;
  contacts.value = added(contacts.value, name.value.trim(), phone.value.trim());
  name.value = '';
  phone.value = '';
};

const open = (contact: Contact | null) => {
  edit.value = contact && { ...contact };
  said.value = '';
};

const save = ({ id, name, phone }: Contact) => {
  if (name.trim() === '') {
    said.value = 'a contact needs a name';
    return;
  }
  contacts.value = contacts.value.map((c) => (c.id === id ? { id, name: name.trim(), phone: phone.trim() } : c));
  open(null);
};
</script>

<template>
  <div data-app>
    <input data-new-name v-model="name" />
    <input data-new-phone v-model="phone" />
    <button data-add @click="add">Add</button>
    <p data-said>{{ said }}</p>
    <ul>
      <li v-for="c in inOrder(contacts)" :key="c.id" data-contact>
        <template v-if="edit?.id === c.id">
          <input data-edit-name v-model="edit.name" />
          <input data-edit-phone v-model="edit.phone" />
          <button data-save @click="save(edit)">Save</button>
          <button data-cancel @click="open(null)">Cancel</button>
        </template>
        <template v-else>
          <span data-name>{{ c.name }}</span> <span data-phone>{{ c.phone }}</span>
          <button data-edit @click="open(c)">Edit</button>
          <button data-remove @click="contacts = contacts.filter((x) => x.id !== c.id)">Remove</button>
        </template>
      </li>
    </ul>
  </div>
</template>
