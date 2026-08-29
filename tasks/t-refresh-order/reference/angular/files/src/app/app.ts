import { Component } from '@angular/core';
import { RefreshOrder } from './refresh-order';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RefreshOrder],
  template: `<app-refresh-order />`,
})
export class App {}
