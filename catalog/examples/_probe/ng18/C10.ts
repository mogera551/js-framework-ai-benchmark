// The order of ngOnInit against the first run of an effect.
import { Component, OnInit, effect, signal } from '@angular/core';

@Component({
  selector: 'aoi-c10',
  standalone: true,
  template: `<span data-out>{{ out() }}</span>`,
})
export class Candidate implements OnInit {
  private readonly seen: string[] = [];
  protected readonly out = signal('');

  private readonly watch = effect(() => { this.seen.push('effect'); });

  ngOnInit(): void {
    this.seen.push('ngOnInit');
    setTimeout(() => this.out.set(this.seen.join('>')), 5);
  }
}
