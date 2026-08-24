import { Component, signal } from '@angular/core';
import { clearCompleted, createState, setFilter, toggleTodo, type Filter, type State } from '../lib/store';
import { visibleTodos } from '../lib/filter';

@Component({
  selector: 'app-root',
  standalone: true,
  template: `
    <div data-app>
      @for (f of filters; track f) {
        <button data-filter [attr.data-filter-name]="f" (click)="state.set(pick(f))">{{ f }}</button>
      }
      <button data-clear (click)="state.set(cleared())">Clear completed</button>
      <ul>
        @for (t of visible(); track t.id) {
          <li data-row [attr.data-row-id]="t.id">
            <input type="checkbox" data-done [checked]="t.done" (change)="state.set(toggled(t.id))" />
            <span data-text>{{ t.text }}</span>
          </li>
        }
      </ul>
    </div>
  `,
})
export class App {
  protected readonly state = signal<State>(createState());
  protected readonly filters: Filter[] = ['all', 'active', 'done'];

  protected visible() {
    return visibleTodos(this.state());
  }

  protected pick(f: Filter): State {
    return setFilter(this.state(), f);
  }

  protected cleared(): State {
    return clearCompleted(this.state());
  }

  protected toggled(id: string): State {
    return toggleTodo(this.state(), id);
  }
}
