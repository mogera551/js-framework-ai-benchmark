// The starting tree of t-find-rows for angular - NOT the reference.
//
// §4.1 puts an L4 task on an existing codebase and asks for a requirement to be
// added to it. This is that codebase: the four birds and their boxes, with no
// way to search. It builds, and it fails the core acceptance set.
import { Component } from '@angular/core';
import { BIRDS } from './birds';

@Component({
  selector: 'app-find-rows',
  standalone: true,
  template: `
    <div data-app>
      <ul>
        @for (bird of shown(); track bird.id) {
          <li data-row>
            <span data-name>{{ bird.name }}</span>
            <input data-pick type="checkbox" />
          </li>
        }
      </ul>
    </div>
  `,
})
export class FindRows {
  protected readonly shown = () => BIRDS;
}
