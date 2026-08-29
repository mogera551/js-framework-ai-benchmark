import { Component } from '@angular/core';
import { ShowRecords } from './show-records';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ShowRecords],
  template: `<app-show-records />`,
})
export class App {}
