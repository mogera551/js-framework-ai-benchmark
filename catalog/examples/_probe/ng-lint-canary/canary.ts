// The canary for the Angular lint. angular-eslint objects to a component
// selector that is not prefixed and not in kebab case, and to an output named
// with an "on" prefix; if a run of the lint cannot see these, it is not a run of
// the lint, and "no findings" over the catalog would mean nothing.
import { Component, output } from '@angular/core';

@Component({
  selector: 'BadSelector',
  standalone: true,
  template: `<span>{{ 1 + 1 }}</span>`,
})
export class Canary {
  readonly onSomething = output<void>();
}
