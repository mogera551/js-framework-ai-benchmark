import { Component } from '@angular/core';
import { PackingBags } from './packing-bags';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [PackingBags],
  template: `<app-packing-bags />`,
})
export class App {}
