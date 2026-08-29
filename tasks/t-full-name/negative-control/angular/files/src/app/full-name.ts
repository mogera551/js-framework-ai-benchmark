// NOT A DELIVERABLE. The negative control for t-full-name in angular: the
// greeting is held in state and rebuilt when the first name changes and not
// when the last does. That is n-derived-value-from-stale-input exactly — a
// derived value told about one of its inputs and not the other.
import { Component, signal } from '@angular/core';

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
  protected readonly greeting = signal('');

  protected writeFirst(e: Event): void {
    const v = (e.target as HTMLInputElement).value;
    this.first.set(v);
    this.greeting.set(greet(v, this.last()));
  }

  protected writeLast(e: Event): void {
    this.last.set((e.target as HTMLInputElement).value);
  }
}
