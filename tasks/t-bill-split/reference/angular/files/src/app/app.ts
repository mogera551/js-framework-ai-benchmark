import { Component } from '@angular/core';
import { BillSplit } from './bill-split';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [BillSplit],
  template: `<app-bill-split />`,
})
export class App {}
