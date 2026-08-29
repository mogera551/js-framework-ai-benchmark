// REFERENCE 16 of n-list-row-interaction-lost (angular) — the rows are painted by hand into a container that is emptied first.
// The row keeps its identity across the change, so the field that had the
// focus still has it after an item is inserted in front of it.
//
// Note what "keeps its identity" has to mean at this level: a row moved with
// appendChild is removed and re-inserted, and that blurs it. So the rows that
// were already there are not touched at all — only what is new is put in.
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
    const held = new Map<string, Element>();
    for (const li of Array.from(ul.children)) {
      const id = li.firstElementChild?.getAttribute('data-for');
      if (id) held.set(id, li);
    }
    let cursor: Element | null = ul.firstElementChild;
    for (const item of list) {
      const existing = held.get(item.id);
      if (existing) { cursor = existing.nextElementSibling; continue; }
      ul.insertBefore(build(item), cursor);
    }
  }
}
