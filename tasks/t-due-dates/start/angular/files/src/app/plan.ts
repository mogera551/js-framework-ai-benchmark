// The plan, for angular.
import { Component, signal } from '@angular/core';
import { add, remove, type Item } from '../lib/plan';

@Component({
  selector: 'app-plan',
  standalone: true,
  template: `
    <div data-app>
      <input data-new [value]="fresh()" (input)="writeFresh($event)" />
      <button data-add (click)="put()">Add</button>
      <ul>
        @for (item of items(); track item.id) {
          <li data-row>
            <span data-text>{{ item.text }}</span>
            <button data-remove (click)="takeOff(item.id)">Take off</button>
          </li>
        }
      </ul>
    </div>
  `,
})
export class Plan {
  protected readonly items = signal<Item[]>([]);
  protected readonly fresh = signal('');

  protected writeFresh(e: Event): void {
    this.fresh.set((e.target as HTMLInputElement).value);
  }

  protected put(): void {
    if (!this.fresh().trim()) return;
    this.items.update((was) => add(was, this.fresh()));
    this.fresh.set('');
  }

  protected takeOff(id: string): void {
    this.items.update((was) => remove(was, id));
  }
}
