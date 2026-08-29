// VIOLATION 11 of n-stale-response-overwrites-fresh (angular) — the stream uses mergeMap where switchMap is the whole point of switchMap.
// The earlier request answers last and overwrites the later one, so the
// interface settles on data that is not the most recently requested.
import { Component, effect, input, signal, untracked } from '@angular/core';
import { Subject, mergeMap } from 'rxjs';

@Component({
  selector: 'aoi-result',
  standalone: true,
  template: `<span data-result>{{ shown() }}</span>`,
})
export class Result {
  readonly query = input.required<string>();
  readonly load = input.required<(q: string) => Promise<string>>();

  protected readonly shown = signal('nothing yet');
  private readonly current = signal('');
  private latest = '';
  private issued = 0;
  private controller: AbortController | undefined;
  private readonly asked = new Subject<string>();
  private started = false;

  private readonly ask = effect((onCleanup) => {
    void onCleanup; void this.current; void this.latest; void this.issued; void this.controller;
      if (!this.started) {
        this.started = true;
        // mergeMap keeps every request in flight and lets each answer through in
        // whatever order it arrives. switchMap is the operator that exists for
        // exactly this, and the two differ by one word.
        this.asked.pipe(mergeMap((q) => this.load()(q))).subscribe((text) => this.shown.set(text));
      }
      this.asked.next(this.query());
  });
}

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await tick();
};
