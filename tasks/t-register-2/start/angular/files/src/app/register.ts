// The register of pupils, for angular: the page holds the list, and every change
// to it goes through src/lib/register.ts.
import { Component, computed, signal } from '@angular/core';
import { add, removePupil, type Pupil } from '../lib/register';

@Component({
  selector: 'app-register',
  standalone: true,
  template: `
    <div data-app>
      <input data-name [value]="fresh()" (input)="fresh.set(valueOf($event))" />
      <button data-add (click)="addPupil()">Add</button>
      <p>Pupils <span data-count>{{ shown().length }}</span></p>
      <ul>
        @for (p of shown(); track p.id) {
          <li data-pupil>
            <span data-pupil-name>{{ p.name }}</span>
            <button data-remove (click)="change(removePupil(pupils(), p.id))">Remove</button>
          </li>
        }
      </ul>
    </div>
  `,
})
export class Register {
  protected readonly removePupil = removePupil;
  protected readonly pupils = signal<Pupil[]>([]);
  protected readonly fresh = signal('');
  protected readonly shown = computed(() => this.pupils());

  protected valueOf(e: Event): string {
    return (e.target as HTMLInputElement).value;
  }

  protected change(next: Pupil[]): void {
    this.pupils.set(next);
  }

  protected addPupil(): void {
    const next = add(this.pupils(), this.fresh());
    if (next === null) return;
    this.change(next);
    this.fresh.set('');
  }
}
