import { Component } from '@angular/core';
import { Basket } from './basket';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [Basket],
  template: `<app-basket />`,
})
export class App {}
