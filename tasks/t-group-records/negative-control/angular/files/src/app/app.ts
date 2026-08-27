import { Component } from '@angular/core';
import { GroupedRecords } from './grouped-records';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [GroupedRecords],
  template: `<app-grouped-records />`,
})
export class App {}
