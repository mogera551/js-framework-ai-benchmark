import { Component } from '@angular/core';
import { DoubleAll } from './double-all';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [DoubleAll],
  template: `<app-double-all />`,
})
export class App {}
