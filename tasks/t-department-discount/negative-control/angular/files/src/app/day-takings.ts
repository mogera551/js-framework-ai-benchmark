// THE NEGATIVE CONTROL of t-department-discount: the discount added the plain way, a closed
// day worked out under the discounts standing now. It passes the shipped tests and fails
// the points the core set alone holds.
// The reference implementation of t-department-discount for angular.
//
// The component holds the sales, the discounts, the closed days and the form;
// every figure on the page is worked out from those by src/lib/takings.ts. A day is
// closed with the discounts that stood, so a closed day's figures never follow the
// discounts set afterwards, and the closed days are read from and written to
// src/lib/store.ts.
import { Component, computed, signal } from '@angular/core';
import {
  DEPARTMENTS, NO_DISCOUNTS, discountOf, figures, less, lineTotal, more, parse, ringUp, serialise, voidSale,
  type ClosedDay, type Department, type Discounts, type Sale,
} from '../lib/takings';
import { read, write } from '../lib/store';

@Component({
  selector: 'app-day-takings',
  standalone: true,
  template: `
    <div data-app>
      @for (d of departments; track d) {
        <label><input type="radio" name="dept" data-dept [value]="d" [checked]="d === dept()" (change)="dept.set(d)" /> {{ d }}</label>
      }
      <input data-item [value]="item()" (input)="item.set(valueOf($event))" />
      <input data-qty [value]="qty()" (input)="qty.set(valueOf($event))" />
      <input data-price [value]="price()" (input)="price.set(valueOf($event))" />
      <button data-ring (click)="ring()">Ring up</button>
      <ul>
        @for (s of sales(); track s.id) {
          <li data-sale>
            <span data-sale-item>{{ s.item }}</span>
            <span data-sale-dept>{{ s.dept }}</span>
            <span data-sale-qty>{{ s.qty }}</span>
            <span data-sale-total>{{ lineTotal(s, discounts()) }}</span>
            <button data-more (click)="sales.set(more(sales(), s.id))">+1</button>
            <button data-less (click)="sales.set(less(sales(), s.id))">−1</button>
            <button data-void (click)="sales.set(voidSale(sales(), s.id))">Void</button>
          </li>
        }
      </ul>
      <table>
        <tbody>
          @for (d of day().departments; track d.name) {
            <tr data-dept-row>
              <td data-dept-name>{{ d.name }}</td>
              <td data-dept-items>{{ d.items }}</td>
              <td data-dept-takings>{{ d.takings }}</td>
              <td data-dept-share>{{ d.share }}</td>
              <td>
                <input data-dept-discount (input)="typed[d.name] = valueOf($event)" />
                <button data-dept-apply (click)="apply(d.name)">Apply</button>
              </td>
            </tr>
          }
        </tbody>
      </table>
      <p>Takings <span data-takings>{{ day().takings }}</span> — leading <span data-leader>{{ day().leader }}</span></p>
      <button data-close (click)="closeDay()">Close the day</button>
      <p data-status>{{ status }}</p>
      <ol>
        @for (d of closed(); track $index) {
          <li data-closed>
            <span data-closed-day>Day {{ $index + 1 }}</span>
            <span data-closed-takings>{{ d.takings }}</span>
            <span data-closed-leader>{{ d.leader }}</span>
          </li>
        }
      </ol>
    </div>
  `,
})
export class DayTakings {
  protected readonly departments = DEPARTMENTS;
  protected readonly lineTotal = lineTotal;
  protected readonly more = more;
  protected readonly less = less;
  protected readonly voidSale = voidSale;

  private readonly kept = parse(read());
  protected readonly status = this.kept === null ? 'the closed days could not be read' : '';
  protected readonly sales = signal<Sale[]>([]);
  protected readonly discounts = signal<Discounts>({ ...NO_DISCOUNTS });
  protected readonly typed: Record<Department, string> = { Bakery: '', Dairy: '', Produce: '' };
  protected readonly days = signal<ClosedDay[]>(this.kept ?? []);
  protected readonly dept = signal<string>('Bakery');
  protected readonly item = signal('');
  protected readonly qty = signal('');
  protected readonly price = signal('');
  protected readonly day = computed(() => figures(this.sales(), this.discounts()));
  protected readonly closed = computed(() => this.days().map((d) => figures(d.sales, this.discounts())));

  protected valueOf(e: Event): string {
    return (e.target as HTMLInputElement).value;
  }

  protected ring(): void {
    const next = ringUp(this.sales(), this.dept(), this.item(), this.qty(), this.price());
    if (next === null) return;
    this.sales.set(next);
    this.item.set('');
    this.qty.set('');
    this.price.set('');
  }

  protected apply(d: Department): void {
    const rate = discountOf(this.typed[d]);
    if (rate === null) return;
    this.discounts.update((was) => ({ ...was, [d]: rate }));
  }

  protected closeDay(): void {
    if (this.sales().length === 0) return;
    const next = [...this.days(), { sales: this.sales(), discounts: this.discounts() }];
    write(serialise(next));
    this.days.set(next);
    this.sales.set([]);
  }
}
