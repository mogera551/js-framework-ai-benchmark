import { Component } from '@angular/core';
import { HistoryList } from './history-list';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [HistoryList],
  template: `<app-history-list />`,
})
export class App {}
