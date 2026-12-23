import { Component, input, output, signal } from '@angular/core';
import { put, remove, rename, type Part } from '../lib/api';

@Component({
  selector: 'app-part-row',
  standalone: true,
  template: `
    <li data-part>
      <span data-name>{{ part().name }}</span>
      <span data-count>{{ part().count }}</span>
      <button data-more [disabled]="held()" (click)="put(1)">One more</button>
      <button data-less [disabled]="held() || part().count === 0" (click)="put(-1)">One less</button>
      <input data-name-field [value]="name()" (input)="type($event)" />
      <button data-rename [disabled]="held()" (click)="renamePart()">Rename</button>
      <button data-remove [disabled]="held()" (click)="removePart()">Remove</button>
    </li>
  `,
})
export class PartRow {
  readonly part = input.required<Part>();
  readonly held = input.required<boolean>();
  readonly change = output<{ what: string; asking: Promise<unknown> }>();
  protected readonly name = signal('');

  protected type(e: Event): void {
    this.name.set((e.target as HTMLInputElement).value);
  }

  protected put(more: number): void {
    const { id, name } = this.part();
    this.change.emit({ what: `one ${more > 0 ? 'more' : 'less'} of ${name}`, asking: put(id, more) });
  }

  protected removePart(): void {
    const { id, name } = this.part();
    this.change.emit({ what: `remove ${name}`, asking: remove(id) });
  }

  protected renamePart(): void {
    const typed = this.name().trim();
    if (typed === '') return;
    this.name.set('');
    const { id, name } = this.part();
    this.change.emit({ what: `rename ${name} to ${typed}`, asking: rename(id, typed) });
  }
}
