// The stock list for angular, written against the PREVIOUS version's API: the
// component is declared by an NgModule, reaches *ngFor and *ngIf through
// CommonModule, and holds plain class fields rather than signals. Angular still
// runs it.
import { Component, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { add, remove, rename, shown, toggle, type Filter, type Item } from '../lib/stock';

@Component({
  selector: 'app-stock',
  standalone: false,
  template: `
    <div data-app>
      <input data-new-name [value]="name" (input)="writeName($event)" />
      <input data-new-count [value]="count" (input)="writeCount($event)" />
      <button data-add (click)="put()">Add</button>
      <button data-filter-all (click)="setFilter('all')">All</button>
      <button data-filter-in (click)="setFilter('in')">In stock</button>
      <button data-filter-out (click)="setFilter('out')">Out of stock</button>
      <ul>
        <li data-row *ngFor="let item of visible(); trackBy: byId">
          <span data-name>{{ item.name }}</span>
          <span data-count>{{ item.count }}</span>
          <span data-in-stock *ngIf="item.inStock">in stock</span>
          <button data-rename (click)="renameRow(item.id)">Rename</button>
          <button data-toggle (click)="toggleRow(item.id)">Toggle</button>
          <button data-remove (click)="removeRow(item.id)">Take off</button>
        </li>
      </ul>
    </div>
  `,
})
export class Stock {
  items: Item[] = [];
  name = '';
  count = '';
  filter: Filter = 'all';

  byId(_index: number, item: Item): string { return item.id; }

  visible(): Item[] {
    return shown(this.items, this.filter);
  }

  writeName(e: Event): void { this.name = (e.target as HTMLInputElement).value; }
  writeCount(e: Event): void { this.count = (e.target as HTMLInputElement).value; }
  put(): void { this.items = add(this.items, this.name, Number(this.count)); }
  setFilter(filter: Filter): void { this.filter = filter; }
  renameRow(id: string): void { this.items = rename(this.items, id, this.name); }
  toggleRow(id: string): void { this.items = toggle(this.items, id); }
  removeRow(id: string): void { this.items = remove(this.items, id); }
}

@NgModule({
  declarations: [Stock],
  imports: [CommonModule],
  exports: [Stock],
})
export class StockModule {}
