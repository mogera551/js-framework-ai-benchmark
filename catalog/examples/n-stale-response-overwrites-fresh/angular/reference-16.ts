// REFERENCE 16 of n-stale-response-overwrites-fresh (angular) — the check guards one of the two places the answer is written, and the view reads the other.
// The currency of the answer is checked where the write happens, so an earlier
// request that answers last is dropped.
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
      if (this.latest !== q) return;
      this.mirror.set(text);
      this.kept.set(text);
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
