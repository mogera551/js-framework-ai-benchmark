import { Component } from '@angular/core';
import { RowDetail } from './row-detail';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RowDetail],
  template: `<app-row-detail />`,
})
export class App {}
