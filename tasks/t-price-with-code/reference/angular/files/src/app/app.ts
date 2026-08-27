import { Component } from '@angular/core';
import { PriceWithCode } from './price-with-code';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [PriceWithCode],
  template: `<app-price-with-code />`,
})
export class App {}
