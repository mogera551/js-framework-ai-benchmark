// The reference implementation of t-seat-plan for angular.
import { Component, computed, signal } from '@angular/core';
import { HALL } from '../lib/hall';

@Component({
  selector: 'app-seat-plan',
  standalone: true,
  template: `
    <div data-app>
      @for (s of hall; track s.id) {
        <button data-seat (click)="press(s.id)">
          <span data-seat-name>{{ s.id }}</span>
          <span data-seat-state>{{ taken().includes(s.id) ? 'taken' : picked().includes(s.id) ? 'picked' : 'free' }}</span>
        </button>
      }
      <ul>
        @for (s of picks(); track s.id) {
          <li data-pick>{{ s.id }}</li>
        }
      </ul>
      <p>Cost <span data-cost>{{ cost() }}</span></p>
      <button data-book (click)="book()">Book</button>
      <p data-said>{{ said() }}</p>
    </div>
  `,
})
export class SeatPlan {
  protected readonly hall = HALL;
  protected readonly taken = signal(HALL.filter((s) => s.taken).map((s) => s.id));
  protected readonly picked = signal<string[]>([]);
  protected readonly said = signal('');
  protected readonly picks = computed(() => HALL.filter((s) => this.picked().includes(s.id)));
  protected readonly cost = computed(() => this.picks().reduce((sum, s) => sum + s.price, 0));

  protected press(id: string): void {
    const picked = this.picked();
    if (this.taken().includes(id)) return;
    if (picked.includes(id)) this.picked.set(picked.filter((p) => p !== id));
    else if (picked.length === 4) return this.said.set('four seats at most');
    else this.picked.set([...picked, id]);
    this.said.set('');
  }

  protected book(): void {
    const picked = this.picked();
    if (picked.length === 0) return;
    this.taken.update((was) => [...was, ...picked]);
    this.picked.set([]);
    this.said.set(picked.length === 1 ? '1 seat booked' : `${picked.length} seats booked`);
  }
}
