// The reference implementation of t-habit-week for angular.
import { Component, signal } from '@angular/core';
import { added, bestRun, cleared, done, parse, turned, type Habit } from '../lib/habits';
import { read, write } from '../lib/store';

@Component({
  selector: 'app-habit-week',
  standalone: true,
  template: `
    <div data-app>
      <input data-new-habit [value]="name()" (input)="type($event)" />
      <button data-add (click)="add()">Add</button>
      <button data-new-week (click)="newWeek()">New week</button>
      <p data-said>{{ said }}</p>
      <ul>
        @for (h of habits(); track h.id) {
          <li data-habit>
            <span data-habit-name>{{ h.name }}</span>
            @for (d of h.days; track $index) {
              <input type="checkbox" data-day [checked]="d" (change)="turn(h.id, $index)" />
            }
            <span data-done>{{ done(h) }}</span> <span data-run>{{ bestRun(h) }}</span>
            <button data-drop (click)="drop(h.id)">Drop</button>
          </li>
        }
      </ul>
    </div>
  `,
})
export class HabitWeek {
  protected readonly done = done;
  protected readonly bestRun = bestRun;
  private readonly kept = parse(read());
  protected readonly said = this.kept === null ? 'the habits could not be read' : '';
  protected readonly habits = signal<Habit[]>(this.kept ?? []);
  protected readonly name = signal('');

  private keep(next: Habit[]): void {
    this.habits.set(next);
    write(JSON.stringify(next));
  }

  protected type(e: Event): void {
    this.name.set((e.target as HTMLInputElement).value);
  }

  protected add(): void {
    const name = this.name().trim();
    if (name === '') return;
    this.keep(added(this.habits(), name));
    this.name.set('');
  }

  protected turn(id: number, day: number): void {
    this.keep(turned(this.habits(), id, day));
  }

  protected newWeek(): void {
    this.keep(cleared(this.habits()));
  }

  protected drop(id: number): void {
    this.keep(this.habits().filter((h) => h.id !== id));
  }
}
