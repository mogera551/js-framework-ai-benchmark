// The workshop's week on one page: each day with its jobs, in the order they are to be done.
import { Component, computed, signal } from '@angular/core';
import { inOrder, made, matches, moves, onDay, parse, serialise, takenBack, type Change, type Job } from '../lib/jobs';
import { read, write } from '../lib/store';
import { DAYS, ROOM, SHUT, dayAfter, type Day } from '../lib/week';

const tally = (did: number, what: string, left: number) => `${did} ${what}${left > 0 ? `, ${left} left` : ''}`;

@Component({
  selector: 'app-week-board',
  standalone: true,
  template: `
    <div data-app>
      <input data-find [value]="find()" (input)="search($event)" />
      <button data-finish-chosen (click)="finishChosen()">Finish chosen</button>
      <button data-undo [disabled]="past().length === 0" (click)="undo()">Undo</button>
      <p data-said>{{ said() }}</p>
      @for (day of days(); track day.name) {
        <section data-day>
          <h2 data-day-name>{{ day.name }}</h2>
          <p data-room>{{ day.shut ? 'shut' : 'room for ' + day.room }}</p>
          <button data-bring [disabled]="day.shut" (click)="bring(day.name)">Bring here</button>
          <button data-clear (click)="clearDay(day.name)">Clear</button>
          <ol>
            @for (j of day.jobs; track j.id) {
              <li data-job>
                <input type="checkbox" data-choose [checked]="chosen().includes(j.id)" (change)="choose(j.id)" />
                <span data-title>{{ j.title }}</span>
                <span data-state>{{ j.state }}</span>
                @if (j.late >= 3) {
                  <strong data-call>call the customer</strong>
                }
                <button data-finish [disabled]="j.state !== 'open'" (click)="finish(j)">Done</button>
                <button data-put-off [disabled]="j.state !== 'open' || day.last" (click)="putOff(j)">Put off</button>
              </li>
            }
          </ol>
        </section>
      }
      <ul>
        @for (line of log(); track $index) {
          <li data-log>{{ line }}</li>
        }
      </ul>
    </div>
  `,
})
export class WeekBoard {
  private readonly jobs = signal<Job[]>(parse(read()));
  protected readonly chosen = signal<string[]>([]);
  protected readonly find = signal('');
  protected readonly past = signal<Change[][]>([]);
  protected readonly log = signal<string[]>([]);
  protected readonly said = signal('');
  protected readonly days = computed(() => DAYS.map((name) => ({
    name,
    shut: SHUT.includes(name),
    room: ROOM - onDay(this.jobs(), name).length,
    last: dayAfter(name) === null,
    jobs: onDay(this.jobs(), name).filter((j) => matches(j, this.find())),
  })));

  protected search(e: Event): void {
    this.find.set((e.target as HTMLInputElement).value);
  }

  private keep(next: Job[]): void {
    this.jobs.set(next);
    write(serialise(next));
  }

  // One press is one change, however many jobs it touches: Undo takes back the whole of
  // it. A press that changes nothing leaves nothing to take back.
  private change(changes: Change[], lines: string[]): void {
    if (changes.length === 0) return;
    this.keep(made(this.jobs(), changes));
    this.past.update((was) => [...was, changes]);
    this.log.update((was) => [...was, ...lines]);
  }

  protected undo(): void {
    const last = this.past().at(-1);
    if (!last) return;
    this.keep(takenBack(this.jobs(), last));
    this.past.update((was) => was.slice(0, -1));
    this.log.update((was) => [...was, 'taken back']);
    this.said.set('taken back');
  }

  protected finish(job: Job): void {
    this.change([{ id: job.id, was: { state: job.state }, is: { state: 'done' } }], [`${job.title}: done`]);
    this.said.set(`${job.title} done`);
  }

  protected putOff(job: Job): void {
    const to = dayAfter(job.day);
    if (to === null) return;
    const there = onDay(this.jobs(), to);
    if (there.length >= ROOM) {
      this.said.set(`${to} is full`);
      return;
    }
    this.change([
      { id: job.id, was: { day: job.day, place: job.place, late: job.late }, is: { day: to, place: there.length + 1, late: job.late + 1 } },
      ...onDay(this.jobs(), job.day).filter((j) => j.place > job.place).map((j) => ({ id: j.id, was: { place: j.place }, is: { place: j.place - 1 } })),
    ], [`${job.title}: ${job.day} to ${to}`]);
    this.said.set(`${job.title} put off to ${to}`);
  }

  // A button that works on many jobs works on what can be seen: a job the search hides
  // is left as it is, chosen or not. It says how many it did and how many it had to
  // leave; a job that is so already is neither.
  protected finishChosen(): void {
    const mine = inOrder(this.jobs()).filter((j) => this.chosen().includes(j.id) && matches(j, this.find()) && j.state !== 'done');
    const able = mine.filter((j) => j.state === 'open');
    this.change(able.map((j) => ({ id: j.id, was: { state: j.state }, is: { state: 'done' } })), able.map((j) => `${j.title}: done`));
    // What it did is no longer chosen. What it left still is.
    this.chosen.update((was) => was.filter((id) => !able.some((j) => j.id === id)));
    this.said.set(tally(able.length, 'done', mine.length - able.length));
  }

  private move(to: Map<string, Day>): void {
    this.change(moves(this.jobs(), to), inOrder(this.jobs()).filter((j) => to.has(j.id)).map((j) => `${j.title}: ${j.day} to ${to.get(j.id)}`));
  }

  protected bring(day: Day): void {
    const mine = inOrder(this.jobs()).filter((j) => this.chosen().includes(j.id) && matches(j, this.find()) && j.day !== day);
    const able = mine.filter((j) => j.state === 'open').slice(0, Math.max(0, ROOM - onDay(this.jobs(), day).length));
    this.move(new Map(able.map((j) => [j.id, day])));
    this.chosen.update((was) => was.filter((id) => !able.some((j) => j.id === id)));
    this.said.set(tally(able.length, `to ${day}`, mine.length - able.length));
  }

  protected clearDay(day: Day): void {
    const mine = onDay(this.jobs(), day).filter((j) => matches(j, this.find()));
    const room = new Map(DAYS.map((d) => [d, SHUT.includes(d) ? 0 : ROOM - onDay(this.jobs(), d).length]));
    const to = new Map<string, Day>();
    for (const j of mine.filter((m) => m.state === 'open')) {
      const next = DAYS.slice(DAYS.indexOf(day) + 1).find((d) => room.get(d)! > 0);
      if (!next) break;
      to.set(j.id, next);
      room.set(next, room.get(next)! - 1);
    }
    this.move(to);
    this.chosen.update((was) => was.filter((id) => !to.has(id)));
    this.said.set(tally(to.size, 'moved on', mine.length - to.size));
  }

  protected choose(id: string): void {
    this.chosen.update((was) => (was.includes(id) ? was.filter((c) => c !== id) : [...was, id]));
  }
}
