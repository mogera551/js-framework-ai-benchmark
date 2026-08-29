import { Component } from '@angular/core';
import { ReloadPanel } from './reload-panel';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ReloadPanel],
  template: `<app-reload-panel />`,
})
export class App {}
