// The contacts on one page, listed by name, one of them editable at a time.
import { createSignal, For, Show } from 'solid-js';
import { added, CONTACTS, inOrder, type Contact } from './lib/contacts';

export function ContactList() {
  const [contacts, setContacts] = createSignal<readonly Contact[]>(CONTACTS);
  const [name, setName] = createSignal('');
  const [phone, setPhone] = createSignal('');
  const [edited, setEdited] = createSignal<number | null>(null);
  const [editName, setEditName] = createSignal('');
  const [editPhone, setEditPhone] = createSignal('');
  const [said, setSaid] = createSignal('');

  const add = () => {
    if (name().trim() === '') return;
    setContacts(added(contacts(), name().trim(), phone().trim()));
    setName('');
    setPhone('');
  };

  const open = (contact: Contact) => {
    setEditName(contact.name);
    setEditPhone(contact.phone);
    setEdited(contact.id);
    setSaid('');
  };

  const close = () => {
    setEdited(null);
    setSaid('');
  };

  const save = (id: number) => {
    if (editName().trim() === '') return setSaid('a contact needs a name');
    setContacts(contacts().map((c) => (c.id === id ? { id, name: editName().trim(), phone: editPhone().trim() } : c)));
    close();
  };

  return (
    <div data-app>
      <input data-new-name value={name()} onInput={(e) => setName(e.currentTarget.value)} />
      <input data-new-phone value={phone()} onInput={(e) => setPhone(e.currentTarget.value)} />
      <button data-add onClick={add}>Add</button>
      <p data-said>{said()}</p>
      <ul>
        <For each={inOrder(contacts())}>{(c) => (
          <li data-contact>
            <Show when={edited() === c.id} fallback={
              <>
                <span data-name>{c.name}</span> <span data-phone>{c.phone}</span>
                <button data-edit onClick={() => open(c)}>Edit</button>
                <button data-remove onClick={() => setContacts(contacts().filter((x) => x.id !== c.id))}>Remove</button>
              </>
            }>
              <input data-edit-name value={editName()} onInput={(e) => setEditName(e.currentTarget.value)} />
              <input data-edit-phone value={editPhone()} onInput={(e) => setEditPhone(e.currentTarget.value)} />
              <button data-save onClick={() => save(c.id)}>Save</button>
              <button data-cancel onClick={close}>Cancel</button>
            </Show>
          </li>
        )}</For>
      </ul>
    </div>
  );
}
