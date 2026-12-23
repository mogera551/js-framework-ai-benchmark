// The reference implementation of t-bill-split for angular.
import { Component, computed, signal } from '@angular/core';
import { split, TIPS } from '../lib/split';

@Component({
  selector: 'app-bill-split',
  standalone: true,
  template: `
    <div data-app>
      <label>Bill <input data-bill [value]="bill()" (input)="bill.set(typed($event))" /></label>
      <label>People <input data-people [value]="people()" (input)="people.set(typed($event))" /></label>
      @for (t of tips; track t) {
        <label><input type="radio" name="tip" data-tip [value]="t" [checked]="percent() === t" (change)="percent.set(t)" /> {{ t }}%</label>
      }
      <p>Tip <span data-tip-amount>{{ figures().tip }}</span></p>
      <p>Total <span data-total>{{ figures().total }}</span></p>
      <p>Each pays <span data-each>{{ figures().each }}</span></p>
      <p>Left over <span data-over>{{ figures().over }}</span></p>
    </div>
  `,
})
export class BillSplit {
  protected readonly tips = TIPS;
  protected readonly bill = signal('');
  protected readonly people = signal('1');
  protected readonly percent = signal(10);
  protected readonly figures = computed(() => split(this.bill(), this.people(), this.percent()));

  protected typed(e: Event): string {
    return (e.target as HTMLInputElement).value;
  }
}
