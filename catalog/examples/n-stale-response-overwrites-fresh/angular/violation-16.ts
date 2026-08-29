// VIOLATION 16 of n-stale-response-overwrites-fresh (angular) — the check guards one of the two places the answer is written, and the view reads the other.
// The check is right and it is on the path it is on. The answer is written to
// two places and only one of them is behind it, so the stale answer reaches the
// screen through the other.
import { Component, effect, input, signal } from '@angular/core';

@Component({
  selector: 'aoi-result',
  standalone: true,
  template: `<span data-result>{{ mirror() }}</span>`,
})
export class Result {
  readonly query = input.required<string>();
  readonly load = input.required<(q: string) => Promise<string>>();

  private readonly kept = signal('');
  protected readonly mirror = signal('');
  private latest = '';

  private readonly ask = effect(() => {
    const q = this.query();
    this.latest = q;
    this.load()(q).then((text) => {
      this.mirror.set(text);                          // written whatever the check says
      if (this.latest === q) this.kept.set(text);     // and this one is behind it
    });
  });
}

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep;
  await tick();
};
