// VIOLATION 06 of n-stale-response-overwrites-fresh (angular) — the check is made when the request is sent, not when the answer arrives.
// The earlier request answers last and overwrites the later one, so the
// interface settles on data that is not the most recently requested.
import { Component, effect, input, signal, untracked } from '@angular/core';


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

  private readonly ask = effect((onCleanup) => {
    void onCleanup; void this.current; void this.latest; void this.issued; void this.controller;
      const q = this.query();
      this.latest = q;
      const stillCurrent = this.latest === q;
      this.load()(q).then((text) => { if (stillCurrent) this.shown.set(text); });
  });
}

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await tick();
};
