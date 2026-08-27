import { Component } from '@angular/core';
import { ReorderLast } from './reorder-last';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ReorderLast],
  template: `<app-reorder-last />`,
})
export class App {}
