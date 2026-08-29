import { Component } from '@angular/core';
import { PrefixAll } from './prefix-all';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [PrefixAll],
  template: `<app-prefix-all />`,
})
export class App {}
