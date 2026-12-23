// The reference implementation of t-packing-bags for angular.
import { Component, computed, signal } from '@angular/core';
import { BagCard } from './bag-card';
import { standing, ticked, withBag, withThing, type Bag } from '../lib/bags';

@Component({
  selector: 'app-packing-bags',
  standalone: true,
  imports: [BagCard],
  template: `
    <div data-app>
      <input data-new-bag [value]="name()" (input)="type($event)" />
      <button data-add-bag (click)="addBag()">Add bag</button>
      <p data-standing>{{ standing() }}</p>
      @for (b of bags(); track b.name) {
        <app-bag-card [bag]="b" (add)="add(b.name, $event)" (tick)="tick(b.name, $event)" (takeOff)="takeOff(b.name)" />
      }
    </div>
  `,
})
export class PackingBags {
  protected readonly bags = signal<Bag[]>([]);
  protected readonly name = signal('');
  protected readonly standing = computed(() => standing(this.bags()));

  protected type(e: Event): void {
    this.name.set((e.target as HTMLInputElement).value);
  }

  protected addBag(): void {
    const next = withBag(this.bags(), this.name());
    if (next === null) return;
    this.bags.set(next);
    this.name.set('');
  }

  protected add(bag: string, thing: string): void {
    this.bags.update((was) => withThing(was, bag, thing));
  }

  protected tick(bag: string, id: number): void {
    this.bags.update((was) => ticked(was, bag, id));
  }

  protected takeOff(bag: string): void {
    this.bags.update((was) => was.filter((b) => b.name !== bag));
  }
}
