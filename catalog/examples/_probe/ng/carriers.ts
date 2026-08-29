// The candidate carriers for n-prerender-runtime-mismatch in angular. Each
// reads the environment while producing its first output, so the two sides
// disagree; what is being measured is what Angular does about it, per carrier.
import { Component, InjectionToken, inject } from '@angular/core';

export const READ_ENV = new InjectionToken<() => string>('aoi.readEnv');

@Component({
  selector: 'aoi-text',
  standalone: true,
  template: `<span data-stamp="text">{{ stamp }}</span>`,
})
export class TextCarrier {
  protected readonly stamp = inject(READ_ENV)();
}

@Component({
  selector: 'aoi-title',
  standalone: true,
  template: `<span data-stamp="title" [title]="stamp">fixed</span>`,
})
export class TitleCarrier {
  protected readonly stamp = inject(READ_ENV)();
}

@Component({
  selector: 'aoi-class',
  standalone: true,
  template: `<span data-stamp="class" [class]="stamp">fixed</span>`,
})
export class ClassCarrier {
  protected readonly stamp = inject(READ_ENV)().replace(/ /g, '-');
}

@Component({
  selector: 'aoi-style',
  standalone: true,
  template: `<span data-stamp="style" [style.--stamp]="stamp">fixed</span>`,
})
export class StyleCarrier {
  protected readonly stamp = inject(READ_ENV)().replace(/ /g, '-');
}

@Component({
  selector: 'aoi-server-only',
  standalone: true,
  template: `<span data-stamp="serverOnly" [attr.title]="extra">fixed</span>`,
})
export class ServerOnlyCarrier {
  private readonly read = inject(READ_ENV);
  protected readonly extra = this.read().includes('ahead') ? this.read() : null;
}

@Component({
  selector: 'aoi-shape',
  standalone: true,
  template: `<span data-stamp="shape">@if (ahead) {<i data-only-ahead>only ahead</i>} @else {<b data-only-live>only live</b>}</span>`,
})
export class ShapeCarrier {
  protected readonly ahead = inject(READ_ENV)().includes('ahead');
}
