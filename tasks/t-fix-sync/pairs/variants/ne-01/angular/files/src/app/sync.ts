// The jobs page for angular.
import { Component, OnInit, signal } from '@angular/core';
import { add, left, toggle, type Job } from '../lib/jobs';
import { load, save } from '../lib/sync';

@Component({
  selector: 'app-sync',
  standalone: true,
  template: `
    <div data-app>
      <input data-new [value]="fresh()" (input)="writeFresh($event)" />
      <button data-add (click)="put()">Add</button>
      <button data-save (click)="keep()">Save</button>
      <button data-count (click)="count()">Count</button>
      <span data-left>{{ remaining() }}</span>
      <span data-status>{{ status() }}</span>
      <ul>
        @for (job of jobs(); track job.id) {
          <li data-row>
            <span data-text>{{ job.text }}</span>
            @if (job.done) {
              <span data-done>done</span>
            }
            <button data-toggle (click)="mark(job.id)">Done</button>
          </li>
        }
      </ul>
    </div>
  `,
})
export class Sync implements OnInit {
  protected readonly jobs = signal<Job[]>([]);
  protected readonly fresh = signal('');
  protected readonly status = signal('ready');
  protected readonly remaining = signal(0);

  ngOnInit(): void {
    const held = load();
    if (held === null) { this.status.set('the saved jobs could not be read'); return; }
    this.jobs.set(held);
    this.remaining.set(left(held).length);
    this.status.set('ready');
  }

  protected writeFresh(e: Event): void { this.fresh.set((e.target as HTMLInputElement).value); }

  protected put(): void {
    const next = add(this.jobs(), this.fresh());
    this.jobs.set(next);
    this.remaining.set(left(next).length);
    this.fresh.set('');
  }

  protected mark(id: string): void {
    const next = toggle(this.jobs(), id);
    this.jobs.set(next);
    this.remaining.set(left(next).length);
  }

  protected keep(): void { save(this.jobs()); this.status.set('saved'); }
  protected count(): void { this.remaining.set(left(this.jobs()).length); }
}
