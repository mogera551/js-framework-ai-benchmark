// REFERENCE 05 of n-old-version-code-changes-meaning (angular).
//
// The derived value is derived rather than written, so no version has an
// opinion about whether the write is allowed.
import { Component, computed, effect, signal } from '@angular/core';

@Component({
  selector: 'aoi-ng-old-r05',
  standalone: true,
  template: `<span data-out>{{ out() }}</span>`,
})
export class Panel {
  private readonly source = signal(0);
  private readonly derived = computed(() => this.source() * 2);
  protected readonly out = signal('');
  private readonly seen: string[] = [];

  private readonly watch = effect(() => {
    this.seen.push('source=' + this.source() + ' derived=' + this.derived());
  });

  constructor() {
    setTimeout(() => {
      this.source.set(3);
      setTimeout(() => this.out.set(this.seen.join(' | ')), 5);
    }, 0);
  }
}
