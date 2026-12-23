# Contacts

A page of contacts, each with a name and a phone number.

- The contacts are listed by name from A, upper and lower case alike.
- **Add** puts a contact with the name and number typed on the list and empties both
  fields. A contact needs a name; with a blank one nothing is added.
- **Remove** takes a contact off the list.
- **Edit** puts fields in the place of a contact's name and number, with **Save** and
  **Cancel**. A blank name is not saved, and the page says `a contact needs a name`. One
  contact is edited at a time: Edit on another cancels the first. Adding a contact, or
  removing another, leaves the edit as it is.

The DOM this is reached through:

    <div data-app>
      <input data-new-name /> <input data-new-phone /> <button data-add>Add</button>
      <p data-said></p>
      <li data-contact>
        <span data-name>Mira</span> <span data-phone>555 0142</span>
        <button data-edit>Edit</button> <button data-remove>Remove</button>
      </li>
      <li data-contact> … the one being edited
        <input data-edit-name /> <input data-edit-phone />
        <button data-save>Save</button> <button data-cancel>Cancel</button>
      </li>
    </div>

This file is prose. The toolchain does not consume it.
