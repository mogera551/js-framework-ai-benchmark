import { Component } from '@angular/core';
import { WatchRows } from './watch-rows';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [WatchRows],
  template: `<app-watch-rows />`,
})
export class App {}
