import { Component } from '@angular/core';
import { StockModule } from './stock';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [StockModule],
  template: `<app-stock />`,
})
export class App {}
