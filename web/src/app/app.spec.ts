import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PLATFORM_ID, signal, computed } from '@angular/core';
import { App } from './app';
import { routes } from './app.routes';
import { FavoritesService } from './core/favorites.service';

describe('App', () => {
  let countSignal: ReturnType<typeof signal<number>>;

  beforeEach(async () => {
    countSignal = signal(0);

    const mockFavoritesService = {
      count: computed(() => countSignal()),
      favorites: computed(() => []),
    };

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter(routes),
        { provide: FavoritesService, useValue: mockFavoritesService },
        { provide: PLATFORM_ID, useValue: 'browser' },
      ],
    }).compileComponents();
  });

  it('renders the site chrome and search nav', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('h1')?.textContent).toContain('Pupocalypse');
    const links = Array.from(el.querySelectorAll('nav a')).map((a) => a.textContent?.trim());
    expect(links).toContain('Search');
    expect(links).toContain('About');
    expect(links).toContain('Store');
    expect(links).toContain('Contact');
  });

  it('renders the Saved nav link', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const savedLink = el.querySelector('.saved-link');
    expect(savedLink).toBeTruthy();
    expect(savedLink?.textContent).toContain('Saved');
  });

  it('shows badge when there are favorites', () => {
    countSignal.set(3);
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const badge = el.querySelector('.badge');
    expect(badge).toBeTruthy();
    expect(badge?.textContent).toContain('3');
  });

  it('hides badge when there are no favorites', () => {
    countSignal.set(0);
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const badge = el.querySelector('.badge');
    expect(badge).toBeFalsy();
  });
});
