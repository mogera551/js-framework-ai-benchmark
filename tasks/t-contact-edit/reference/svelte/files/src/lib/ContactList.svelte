<!-- The contacts on one page, listed by name, one of them editable at a time. -->
<script lang="ts">
  import { added, CONTACTS, inOrder, type Contact } from './contacts';

  let contacts = $state.raw<readonly Contact[]>(CONTACTS);
  let name = $state('');
  let phone = $state('');
  let edit = $state<Contact | null>(null);
  let said = $state('');

  const add = () => {
    if (name.trim() === '') return;
    contacts = added(contacts, name.trim(), phone.trim());
    name = '';
    phone = '';
  };

  const open = (contact: Contact | null) => {
    edit = contact && { ...contact };
    said = '';
  };

  const save = ({ id, name, phone }: Contact) => {
    if (name.trim() === '') {
      said = 'a contact needs a name';
      return;
    }
    contacts = contacts.map((c) => (c.id === id ? { id, name: name.trim(), phone: phone.trim() } : c));
    open(null);
  };
</script>

<div data-app>
  <input data-new-name bind:value={name} />
  <input data-new-phone bind:value={phone} />
  <button data-add onclick={add}>Add</button>
  <p data-said>{said}</p>
  <ul>
    {#each inOrder(contacts) as c (c.id)}
      <li data-contact>
        {#if edit?.id === c.id}
          <input data-edit-name bind:value={edit.name} />
          <input data-edit-phone bind:value={edit.phone} />
          <button data-save onclick={() => edit && save(edit)}>Save</button>
          <button data-cancel onclick={() => open(null)}>Cancel</button>
        {:else}
          <span data-name>{c.name}</span> <span data-phone>{c.phone}</span>
          <button data-edit onclick={() => open(c)}>Edit</button>
          <button data-remove onclick={() => (contacts = contacts.filter((x) => x.id !== c.id))}>Remove</button>
        {/if}
      </li>
    {/each}
  </ul>
</div>
