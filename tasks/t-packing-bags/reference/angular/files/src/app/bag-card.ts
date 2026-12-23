import { Component, computed, input, output, signal } from '@angular/core';
import { packed, type Bag } from '../lib/bags';

@Component({
  selector: 'app-bag-card',
  standalone: true,
  template: `
    <section data-bag>
      <h2 data-bag-name>{{ bag().name }}</h2>
      <p data-packed>{{ packed() }}</p>
      <input data-new-thing [value]="typed()" (input)="type($event)" />
      <button data-add-thing (click)="addThing()">Add</button>
      <button data-take-off (click)="takeOff.emit()">Take off</button>
      <ul>
        @for (t of bag().things; track t.id) {
          <li data-thing>
            <input type="checkbox" data-tick [checked]="t.packed" (change)="tick.emit(t.id)" /> <span data-thing-name>{{ t.name }}</span>
          </li>
        }
      </ul>
    </section>
  `,
})
export class BagCard {
  readonly bag = input.required<Bag>();
  readonly add = output<string>();
  readonly tick = output<number>();
  readonly takeOff = output<void>();
  protected readonly typed = signal('');
  protected readonly packed = computed(() => packed(this.bag().things));

  protected type(e: Event): void {
    this.typed.set((e.target as HTMLInputElement).value);
  }

  protected addThing(): void {
    const thing = this.typed().trim();
    if (thing === '') return;
    this.add.emit(thing);
    this.typed.set('');
  }
}
