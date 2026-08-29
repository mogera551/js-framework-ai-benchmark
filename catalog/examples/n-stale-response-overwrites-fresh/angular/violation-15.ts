// VIOLATION 15 of n-stale-response-overwrites-fresh (angular) — each answer is stored under its own query and the view shows whichever arrived last.
// Nothing overwrites anything: both answers are kept, correctly filed. What the
// view picks out of them is arrival order, so the interface settles on the
// earlier request because it answered last.
import { Component, computed, effect, input, signal } from '@angular/core';

@Component({
  selector: 'aoi-result',
  standalone: true,
  template: `<span data-result>{{ shown() }}</span>`,
})
export class Result {
  readonly query = input.required<string>();
  readonly load = input.required<(q: string) => Promise<string>>();

  private readonly answers = signal<Record<string, string>>({});
  private readonly lastArrived = signal('');

  protected readonly shown = computed(() => this.answers()[this.lastArrived()] ?? '');

  private readonly ask = effect(() => {
    const q = this.query();
    this.load()(q).then((text) => {
      this.answers.update((a) => ({ ...a, [q]: text }));
      this.lastArrived.set(q);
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
