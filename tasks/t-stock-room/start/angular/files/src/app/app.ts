import { Component } from '@angular/core';
import { StockRoom } from './stock-room';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [StockRoom],
  template: `<app-stock-room />`,
})
export class App {}
