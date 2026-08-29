import { Component } from '@angular/core';
import { SyncRows } from './sync-rows';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [SyncRows],
  template: `<app-sync-rows />`,
})
export class App {}
