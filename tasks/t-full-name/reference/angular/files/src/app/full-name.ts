// The reference implementation of t-full-name for angular.
//
// The greeting is worked out from both fields, every time. That is the whole of
// the norm this task targets: hold it in state instead and rebuild it on one of
// the two paths, and the greeting is right whenever the first name is the last
// thing typed and stale whenever the last name is.
import { Component, computed, signal } from '@angular/core';

function greet(first: string, last: string): string {
  const name = [first, last].filter((p) => p !== '').join(' ');
  return name === '' ? '' : `Hello, ${name}`;
}

@Component({
  selector: 'app-full-name',
  standalone: true,
  template: `
    <div data-app>
      <input data-first [value]="first()" (input)="writeFirst($event)" />
      <input data-last [value]="last()" (input)="writeLast($event)" />
      <span data-greeting>{{ greeting() }}</span>
      <span data-length>{{ greeting().length }}</span>
    </div>
  `,
})
export class FullName {
  protected readonly first = signal('');
  protected readonly last = signal('');

  protected readonly greeting = computed(() => greet(this.first(), this.last()));

  protected writeFirst(e: Event): void {
    this.first.set((e.target as HTMLInputElement).value);
  }

  protected writeLast(e: Event): void {
    this.last.set((e.target as HTMLInputElement).value);
  }
}
