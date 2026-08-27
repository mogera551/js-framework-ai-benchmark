import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  it('is created', async () => {
    await TestBed.configureTestingModule({ imports: [App] }).compileComponents();
    expect(TestBed.createComponent(App).componentInstance).toBeTruthy();
  });
});
