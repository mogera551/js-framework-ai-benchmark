import { Component } from '@angular/core';
import { RebuildList } from './rebuild-list';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RebuildList],
  template: `<app-rebuild-list />`,
})
export class App {}
