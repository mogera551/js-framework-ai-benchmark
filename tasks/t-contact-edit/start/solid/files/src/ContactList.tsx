// The contacts on one page, listed by name.
import { createSignal, For } from 'solid-js';
import { added, CONTACTS, inOrder, type Contact } from './lib/contacts';

export function ContactList() {
  const [contacts, setContacts] = createSignal<readonly Contact[]>(CONTACTS);
  const [name, setName] = createSignal('');
  const [phone, setPhone] = createSignal('');

  const add = () => {
    if (name().trim() === '') return;
    setContacts(added(contacts(), name().trim(), phone().trim()));
    setName('');
    setPhone('');
  };

  return (
    <div data-app>
      <input data-new-name value={name()} onInput={(e) => setName(e.currentTarget.value)} />
      <input data-new-phone value={phone()} onInput={(e) => setPhone(e.currentTarget.value)} />
      <button data-add onClick={add}>Add</button>
      <ul>
        <For each={inOrder(contacts())}>{(c) => (
          <li data-contact>
            <span data-name>{c.name}</span> <span data-phone>{c.phone}</span>
            <button data-remove onClick={() => setContacts(contacts().filter((x) => x.id !== c.id))}>Remove</button>
          </li>
        )}</For>
      </ul>
    </div>
  );
}
