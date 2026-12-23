// The contacts on one page, listed by name, one of them editable at a time.
import { Component, computed, signal } from '@angular/core';
import { added, CONTACTS, inOrder, type Contact } from '../lib/contacts';

@Component({
  selector: 'app-contact-list',
  standalone: true,
  template: `
    <div data-app>
      <input data-new-name [value]="name()" (input)="name.set(typed($event))" />
      <input data-new-phone [value]="phone()" (input)="phone.set(typed($event))" />
      <button data-add (click)="add()">Add</button>
      <p data-said>{{ said() }}</p>
      <ul>
        @for (c of listed(); track c.id) {
          <li data-contact>
            @if (edited() === c.id) {
              <input data-edit-name [value]="editName()" (input)="editName.set(typed($event))" />
              <input data-edit-phone [value]="editPhone()" (input)="editPhone.set(typed($event))" />
              <button data-save (click)="save(c.id)">Save</button>
              <button data-cancel (click)="close()">Cancel</button>
            } @else {
              <span data-name>{{ c.name }}</span> <span data-phone>{{ c.phone }}</span>
              <button data-edit (click)="open(c)">Edit</button>
              <button data-remove (click)="remove(c.id)">Remove</button>
            }
          </li>
        }
      </ul>
    </div>
  `,
})
export class ContactList {
  private readonly contacts = signal<readonly Contact[]>(CONTACTS);
  protected readonly listed = computed(() => inOrder(this.contacts()));
  protected readonly name = signal('');
  protected readonly phone = signal('');
  protected readonly edited = signal<number | null>(null);
  protected readonly editName = signal('');
  protected readonly editPhone = signal('');
  protected readonly said = signal('');

  protected typed(e: Event): string {
    return (e.target as HTMLInputElement).value;
  }

  protected add(): void {
    const name = this.name().trim();
    if (name === '') return;
    this.contacts.update((was) => added(was, name, this.phone().trim()));
    this.name.set('');
    this.phone.set('');
  }

  protected remove(id: number): void {
    this.contacts.update((was) => was.filter((c) => c.id !== id));
  }

  protected open(contact: Contact): void {
    this.editName.set(contact.name);
    this.editPhone.set(contact.phone);
    this.edited.set(contact.id);
    this.said.set('');
  }

  protected close(): void {
    this.edited.set(null);
    this.said.set('');
  }

  protected save(id: number): void {
    const name = this.editName().trim();
    if (name === '') return this.said.set('a contact needs a name');
    this.contacts.update((was) => was.map((c) => (c.id === id ? { id, name, phone: this.editPhone().trim() } : c)));
    this.close();
  }
}
