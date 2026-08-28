import { Component } from '@angular/core';
import { Stock } from './stock';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [Stock],
  template: `<app-stock />`,
})
export class App {}
