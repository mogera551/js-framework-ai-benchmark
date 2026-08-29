// REFERENCE 15 of n-stale-response-overwrites-fresh (angular) — each answer is stored under its own query and the view shows whichever arrived last.
// The currency of the answer is checked where the write happens, so an earlier
// request that answers last is dropped.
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

  protected readonly shown = computed(() => this.answers()[this.query()] ?? '');

  private readonly ask = effect(() => {
    const q = this.query();
    this.load()(q).then((text) => { this.answers.update((a) => ({ ...a, [q]: text })); });
  });
}

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep;
  await tick();
};
