# Contacts

A page of contacts, each with a name and a phone number.

- The contacts are listed by name from A, upper and lower case alike.
- **Add** puts a contact with the name and number typed on the list and empties both
  fields. A contact needs a name; with a blank one nothing is added.
- **Remove** takes a contact off the list.

The DOM this is reached through:

    <div data-app>
      <input data-new-name /> <input data-new-phone /> <button data-add>Add</button>
      <li data-contact>
        <span data-name>Mira</span> <span data-phone>555 0142</span>
        <button data-remove>Remove</button>
      </li>
    </div>

This file is prose. The toolchain does not consume it.
