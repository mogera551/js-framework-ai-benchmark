import '@angular/compiler';
import { getTestBed } from '@angular/core/testing';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';

getTestBed().initTestEnvironment(BrowserTestingModule, platformBrowserTesting());

// happy-dom unchecks the other radio buttons of a group without dropping what it
// remembers of them, and querySelector(':checked') then names the button checked
// before. Their memory is dropped with the checked button's own (audit §332).
const keyOf = (o: object | null): symbol | undefined =>
  o === null ? undefined : Object.getOwnPropertySymbols(o).find((s) => s.description === 'clearCache') ?? keyOf(Object.getPrototypeOf(o));
const key = keyOf(HTMLInputElement.prototype);
if (key) {
  const proto = HTMLInputElement.prototype as any;
  const clear = proto[key];
  proto[key] = function (this: HTMLInputElement) {
    clear.call(this);
    if (this.type !== 'radio' || !this.name) return;
    for (const other of (this.form ?? this.getRootNode() as ParentNode).querySelectorAll('input')) {
      if (other !== this && other.type === 'radio' && other.name === this.name) clear.call(other);
    }
  };
}
