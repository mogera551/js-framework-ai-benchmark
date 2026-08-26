import { Component, computed, signal } from '@angular/core';
import { addTodo, remaining, removeTodo, toggleTodo, type Todo } from '../lib/todo';
import { byNewestFirst } from '../lib/order';
import { shareLink } from '../lib/share';

@Component({
  selector: 'app-todo-list',
  standalone: true,
  template: `
    <div data-app>
      <input data-text [value]="text()" (input)="text.set(valueOf($event))" />
      <button data-add (click)="add()">Add</button>
      <button data-order (click)="newestFirst.set(!newestFirst())">Newest first</button>
      <span data-remaining>{{ left() }}</span>
      <ul>
        @for (t of shown(); track t.id) {
          <li data-row [attr.data-row-id]="t.id" [attr.data-done]="String(t.done)">
            <span data-label>{{ t.text }}</span>
            <button data-toggle [attr.data-toggle-id]="t.id" (click)="items.set(toggle(t.id))">toggle</button>
            <a data-share [attr.data-share-id]="t.id" [attr.href]="link(t.text)">share</a>
            <button data-remove [attr.data-remove-id]="t.id" (click)="items.set(drop(t.id))">remove</button>
          </li>
        }
      </ul>
    </div>
  `,
})
export class TodoList {
  protected readonly items = signal<Todo[]>([
    { id: '1', text: 'Buy milk', done: false },
    { id: '2', text: 'a + b', done: false },
  ]);
  protected readonly text = signal('');
  protected readonly newestFirst = signal(false);

  protected readonly shown = computed(() => (this.newestFirst() ? byNewestFirst(this.items()) : this.items()));
  protected readonly left = computed(() => remaining(this.items()));

  protected readonly String = String;

  protected valueOf(e: Event): string {
    return (e.target as HTMLInputElement).value;
  }

  protected link(text: string): string {
    return shareLink(text);
  }

  protected toggle(id: string): Todo[] {
    return toggleTodo(this.items(), id);
  }

  protected drop(id: string): Todo[] {
    return removeTodo(this.items(), id);
  }

  protected add(): void {
    this.items.set(addTodo(this.items(), this.text()));
    this.text.set('');
  }
}
