// The contacts on one page, listed by name.
import { useState } from 'react';
import { added, CONTACTS, inOrder, type Contact } from './lib/contacts';

export function ContactList() {
  const [contacts, setContacts] = useState<readonly Contact[]>(CONTACTS);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  const add = () => {
    if (name.trim() === '') return;
    setContacts(added(contacts, name.trim(), phone.trim()));
    setName('');
    setPhone('');
  };

  return (
    <div data-app>
      <input data-new-name value={name} onChange={(e) => setName(e.target.value)} />
      <input data-new-phone value={phone} onChange={(e) => setPhone(e.target.value)} />
      <button data-add onClick={add}>Add</button>
      <ul>
        {inOrder(contacts).map((c) => (
          <li key={c.id} data-contact>
            <span data-name>{c.name}</span> <span data-phone>{c.phone}</span>
            <button data-remove onClick={() => setContacts(contacts.filter((x) => x.id !== c.id))}>Remove</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
