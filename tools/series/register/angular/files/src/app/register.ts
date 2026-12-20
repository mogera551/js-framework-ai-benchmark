// The register of pupils, for angular: the page holds the list, and every change // @1+
// to it goes through src/lib/register.ts. // @1+
import { Component, computed, signal } from '@angular/core';
import { add, removePupil, type Pupil } from '../lib/register'; // @1-1
import { add, removePupil, togglePresent, type Pupil } from '../lib/register'; // @2-2
import { add, removePupil, shownBy, switchGroup, togglePresent, type Filter, type Pupil } from '../lib/register'; // @3-3
import { add, parse, removePupil, serialise, shownBy, switchGroup, togglePresent, type Filter, type Pupil } from '../lib/register'; // @4+
import { read, write } from '../lib/store'; // @4+

@Component({
  selector: 'app-register',
  standalone: true,
  template: `
    <div data-app>
      <input data-name [value]="fresh()" (input)="fresh.set(valueOf($event))" />
      <button data-add (click)="addPupil()">Add</button>
      <!-- @3{ -->
      <button data-show-all (click)="filter.set('All')">All</button>
      <button data-show-red (click)="filter.set('Red')">Red</button>
      <button data-show-blue (click)="filter.set('Blue')">Blue</button>
      <!-- }@ -->
      <!-- @4{ -->
      <button data-save (click)="save()">Save</button>
      <button data-load (click)="load()">Load</button>
      <!-- }@ -->
      <button data-undo (click)="undo()">Take back</button><!-- @5+ -->
      <p data-status>{{ status() }}</p><!-- @4+ -->
      <p>Pupils <span data-count>{{ shown().length }}</span></p>
      <p>Present <span data-present-count>{{ presentCount() }}</span></p><!-- @2+ -->
      <ul>
        @for (p of shown(); track p.id) {
          <li data-pupil>
            <span data-pupil-name>{{ p.name }}</span>
            <span data-mark>{{ p.present ? 'present' : 'absent' }}</span><!-- @2+ -->
            <button data-present (click)="change(togglePresent(pupils(), p.id))">Present</button><!-- @2+ -->
            <span data-group>{{ p.group }}</span><!-- @3+ -->
            <button data-switch (click)="change(switchGroup(pupils(), p.id))">Switch</button><!-- @3+ -->
            <button data-remove (click)="change(removePupil(pupils(), p.id))">Remove</button>
          </li>
        }
      </ul>
    </div>
  `,
})
export class Register {
  protected readonly removePupil = removePupil;
  protected readonly togglePresent = togglePresent; // @2+
  protected readonly switchGroup = switchGroup; // @3+
  protected readonly pupils = signal<Pupil[]>([]);
  protected readonly fresh = signal('');
  protected readonly filter = signal<Filter>('All'); // @3+
  protected readonly status = signal(''); // @4+
  private readonly history = signal<Pupil[][]>([]); // @5+
  protected readonly shown = computed(() => this.pupils()); // @1-2
  protected readonly shown = computed(() => shownBy(this.pupils(), this.filter())); // @3+
  protected readonly presentCount = computed(() => this.shown().filter((p) => p.present).length); // @2+

  protected valueOf(e: Event): string {
    return (e.target as HTMLInputElement).value;
  }

  protected change(next: Pupil[]): void {
    this.history.update((was) => [...was, this.pupils()]); // @5+
    this.pupils.set(next);
  }

  protected addPupil(): void {
    const next = add(this.pupils(), this.fresh());
    if (next === null) return;
    this.change(next);
    this.fresh.set('');
  }
  // @4{

  protected save(): void {
    write(serialise(this.pupils()));
    this.status.set('saved');
  }

  protected load(): void {
    const held = parse(read());
    if (held === null) { this.status.set('the register could not be read'); return; }
    this.change(held);
    this.status.set('loaded');
  }
  // }@
  // @5{

  protected undo(): void {
    const was = this.history();
    if (was.length === 0) { this.status.set('nothing to take back'); return; }
    this.pupils.set(was[was.length - 1]);
    this.history.set(was.slice(0, -1));
  }
  // }@
}
