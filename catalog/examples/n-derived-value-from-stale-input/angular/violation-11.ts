// VIOLATION 11 of n-derived-value-from-stale-input (angular) — the total comes from a stream that answered once.
// The quantity moves and the total stays where it was, so what is on the screen
// no longer follows from its inputs.
import {
  Component, Injectable, Injector, afterNextRender, computed, inject, input, signal, untracked,
  OnInit,
} from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'aoi-total',
  standalone: true,
  template: `<span data-total>{{ total() }}</span>`,
})
export class Total implements OnInit {
  readonly price = input.required<number>();
  readonly quantity = input.required<number>();

  private readonly answered = new BehaviorSubject(0);
  protected readonly total = toSignal(this.answered, { initialValue: 0 });

  ngOnInit(): void {
    this.answered.next(this.price() * this.quantity());
  }
}
