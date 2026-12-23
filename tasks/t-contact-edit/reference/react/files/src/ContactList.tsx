// The contacts on one page, listed by name, one of them editable at a time.
import { useState } from 'react';
import { added, CONTACTS, inOrder, type Contact } from './lib/contacts';

export function ContactList() {
  const [contacts, setContacts] = useState<readonly Contact[]>(CONTACTS);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [edit, setEdit] = useState<Contact | null>(null);
  const [said, setSaid] = useState('');

  const add = () => {
    if (name.trim() === '') return;
    setContacts(added(contacts, name.trim(), phone.trim()));
    setName('');
    setPhone('');
  };

  const open = (contact: Contact | null) => {
    setEdit(contact);
    setSaid('');
  };

  const save = (typed: Contact) => {
    if (typed.name.trim() === '') return setSaid('a contact needs a name');
    setContacts(contacts.map((c) => (c.id === typed.id ? { ...c, name: typed.name.trim(), phone: typed.phone.trim() } : c)));
    open(null);
  };

  return (
    <div data-app>
      <input data-new-name value={name} onChange={(e) => setName(e.target.value)} />
      <input data-new-phone value={phone} onChange={(e) => setPhone(e.target.value)} />
      <button data-add onClick={add}>Add</button>
      <p data-said>{said}</p>
      <ul>
        {inOrder(contacts).map((c) => (
          <li key={c.id} data-contact>
            {edit?.id === c.id ? (
              <>
                <input data-edit-name value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} />
                <input data-edit-phone value={edit.phone} onChange={(e) => setEdit({ ...edit, phone: e.target.value })} />
                <button data-save onClick={() => save(edit)}>Save</button>
                <button data-cancel onClick={() => open(null)}>Cancel</button>
              </>
            ) : (
              <>
                <span data-name>{c.name}</span> <span data-phone>{c.phone}</span>
                <button data-edit onClick={() => open(c)}>Edit</button>
                <button data-remove onClick={() => setContacts(contacts.filter((x) => x.id !== c.id))}>Remove</button>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
