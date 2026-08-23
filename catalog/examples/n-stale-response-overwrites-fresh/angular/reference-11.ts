// REFERENCE 11 of n-stale-response-overwrites-fresh (angular) — the stream uses mergeMap where switchMap is the whole point of switchMap.
// The currency of the answer is checked where the write happens, so an earlier
// request that answers last is dropped.
import { Component, effect, input, signal, untracked } from '@angular/core';
import { Subject, switchMap } from 'rxjs';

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
        this.asked.pipe(switchMap((q) => this.load()(q))).subscribe((text) => this.shown.set(text));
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
