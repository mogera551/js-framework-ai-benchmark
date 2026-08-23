// VIOLATION 03 of n-lost-update-from-stale-read (angular) — the value is read from the rendered text on the page.
// Both updates are computed from the same earlier read, so the second carries
// no knowledge of the first and replaces it. The count reaches one.
import { Component, computed, effect, signal, untracked, viewChild, ElementRef } from '@angular/core';


@Component({
  selector: 'aoi-counter',
  standalone: true,
  template: `<button data-btn="03" (click)="bumpTwice()"><span #field>{{ n() }}</span></button>`,
})
export class Counter {
  protected readonly n = signal(0);
  protected readonly pair = signal({ count: 0 });
  private readonly field = viewChild<ElementRef<HTMLElement>>('field');

  protected bumpTwice(): void {
    const onScreen = Number(this.field()?.nativeElement.textContent?.trim() ?? '0');
    this.n.set(onScreen + 1);
    this.n.set(onScreen + 1);
  }
}

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await tick();
};
