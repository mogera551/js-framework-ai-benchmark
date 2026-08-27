import { Component } from '@angular/core';
import { ShowDetail } from './show-detail';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ShowDetail],
  template: `<app-show-detail />`,
})
export class App {}
