// The reference implementation of t-due-dates for angular.
import { Component, signal } from '@angular/core';
import { add, ordered, overdue, remove, type Item } from '../lib/plan';

@Component({
  selector: 'app-plan',
  standalone: true,
  template: `
    <div data-app>
      <input data-new [value]="fresh()" (input)="writeFresh($event)" />
      <input data-due [value]="due()" (input)="writeDue($event)" />
      <button data-add (click)="put()">Add</button>
      <ul>
        @for (item of shown(); track item.id) {
          <li data-row>
            <span data-text>{{ item.text }}</span>
            <span data-due-shown>{{ item.due }}</span>
            @if (isPast(item.due)) {
              <span data-overdue>past</span>
            }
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
  protected readonly due = signal('');

  protected shown(): Item[] {
    return ordered(this.items());
  }

  protected isPast(due: string): boolean {
    return overdue(due);
  }

  protected writeFresh(e: Event): void {
    this.fresh.set((e.target as HTMLInputElement).value);
  }

  protected writeDue(e: Event): void {
    this.due.set((e.target as HTMLInputElement).value);
  }

  protected put(): void {
    if (!this.fresh().trim()) return;
    this.items.update((was) => add(was, this.fresh(), this.due()));
    this.fresh.set('');
    this.due.set('');
  }

  protected takeOff(id: string): void {
    this.items.update((was) => remove(was, id));
  }
}
