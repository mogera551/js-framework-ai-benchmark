<!-- The contacts on one page, listed by name. -->
<script lang="ts">
  import { added, CONTACTS, inOrder, type Contact } from './contacts';

  let contacts = $state.raw<readonly Contact[]>(CONTACTS);
  let name = $state('');
  let phone = $state('');

  const add = () => {
    if (name.trim() === '') return;
    contacts = added(contacts, name.trim(), phone.trim());
    name = '';
    phone = '';
  };
</script>

<div data-app>
  <input data-new-name bind:value={name} />
  <input data-new-phone bind:value={phone} />
  <button data-add onclick={add}>Add</button>
  <ul>
    {#each inOrder(contacts) as c (c.id)}
      <li data-contact>
        <span data-name>{c.name}</span> <span data-phone>{c.phone}</span>
        <button data-remove onclick={() => (contacts = contacts.filter((x) => x.id !== c.id))}>Remove</button>
      </li>
    {/each}
  </ul>
</div>
