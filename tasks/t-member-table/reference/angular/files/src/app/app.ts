import { Component } from '@angular/core';
import { MemberTable } from './member-table';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [MemberTable],
  template: `<app-member-table />`,
})
export class App {}
