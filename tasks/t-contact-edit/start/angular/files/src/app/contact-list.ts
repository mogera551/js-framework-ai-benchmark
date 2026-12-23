// The contacts on one page, listed by name.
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
      <ul>
        @for (c of listed(); track c.id) {
          <li data-contact>
            <span data-name>{{ c.name }}</span> <span data-phone>{{ c.phone }}</span>
            <button data-remove (click)="remove(c.id)">Remove</button>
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
}
