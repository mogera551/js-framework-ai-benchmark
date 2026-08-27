// NOT A DELIVERABLE. The negative control for t-find-rows in angular: THE FILTER
// RE-NUMBERS WHAT IT KEPT, and nothing else is changed. Narrowing the list
// moves the surviving rows up, so their numbers change, so their ids change, so
// every one of them is thrown away and made again — several times a second,
// while somebody is typing. The tick goes with them. That is
// n-list-row-interaction-lost exactly.
import { Component, computed, signal } from '@angular/core';
import { BIRDS, type Bird } from './birds';

@Component({
  selector: 'app-find-rows',
  standalone: true,
  template: `
    <div data-app>
      <input data-search [value]="needle()" (input)="write($event)" />
      <ul>
        @for (bird of shown(); track bird.id) {
          <li data-row>
            <span data-name>{{ bird.name }}</span>
            <input data-pick type="checkbox" />
          </li>
        }
      </ul>
    </div>
  `,
})
export class FindRows {
  protected readonly needle = signal('');

  protected readonly shown = computed(() => {
    const kept: Bird[] = BIRDS.filter((b) => b.name.toLowerCase().includes(this.needle().toLowerCase()));
    return kept.map((b, i) => ({ ...b, id: `row-${i}` }));
  });

  protected write(e: Event): void {
    this.needle.set((e.target as HTMLInputElement).value);
  }
}
