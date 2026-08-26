// REFERENCE 16 of n-derived-value-from-stale-input (angular) — the result is worked out afresh every time and painted into the element once.
// The computation is told about everything it reads, so the shown result always
// follows from its inputs.
import { Component, ElementRef, afterNextRender, computed, effect, inject, input } from '@angular/core';

@Component({
  selector: 'aoi-total',
  standalone: true,
  template: `<span data-total></span>`,
})
export class Total {
  readonly price = input.required<number>();
  readonly quantity = input.required<number>();

  protected readonly total = computed(() => this.price() * this.quantity());

  private readonly host = inject(ElementRef) as ElementRef<HTMLElement>;

  constructor() {
    afterNextRender(() => this.paint());
  }

  private readonly repaint = effect(() => {
    const t = this.total();
    const el = this.host.nativeElement.querySelector('[data-total]');
    if (el) el.textContent = String(t);
  });

  private paint(): void {
    const el = this.host.nativeElement.querySelector('[data-total]');
    if (el) el.textContent = String(this.total());
  }
}
