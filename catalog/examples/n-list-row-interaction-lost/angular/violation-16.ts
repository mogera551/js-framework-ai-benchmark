// VIOLATION 16 of n-list-row-interaction-lost (angular) — the rows are painted by hand into a container that is emptied first.
// The change throws the row that was holding the focus away and builds a new
// one, so the interaction the row was holding goes with it.
import { Component, ElementRef, afterNextRender, effect, inject, input } from '@angular/core';

export type Item = { id: string; label: string };

const build = (item: Item): HTMLLIElement => {
  const li = document.createElement('li');
  const input = document.createElement('input');
  input.setAttribute('data-field', '');
  input.setAttribute('data-for', item.id);
  input.setAttribute('data-variant', '16');
  li.appendChild(input);
  return li;
};

@Component({
  selector: 'aoi-list',
  standalone: true,
  template: `<ul data-box></ul>`,
})
export class List {
  readonly items = input.required<Item[]>();

  private readonly host = inject(ElementRef) as ElementRef<HTMLElement>;

  constructor() {
    afterNextRender(() => this.paint(this.items()));
  }

  private readonly repaint = effect(() => {
    const list = this.items();
    if (this.host.nativeElement.querySelector('[data-box]')) this.paint(list);
  });

  private paint(list: Item[]): void {
    const ul = this.host.nativeElement.querySelector('[data-box]');
    if (!ul) return;
    ul.textContent = '';                  // and everything the rows held with it
    for (const item of list) ul.appendChild(build(item));
  }
}
