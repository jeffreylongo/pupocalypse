import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { signal, computed, WritableSignal, PLATFORM_ID } from '@angular/core';
import { SavedComponent } from './saved';
import { FavoritesService, FavoriteDog } from '../../core/favorites.service';
import { Dog } from '../../core/dog';

const mockFavorites: FavoriteDog[] = [
  {
    id: 'rg:1001',
    name: 'Luna',
    breed: 'Labrador',
    photo: '/assets/luna.jpg',
    savedAt: 2000,
    snapshot: {
      id: 'rg:1001',
      provider: 'Mock',
      name: 'Luna',
      breed: 'Labrador',
      age: 'Young',
      sex: 'Female',
      size: 'Large',
      photos: ['/assets/luna.jpg'],
      organizationName: 'Test Rescue',
    },
  },
  {
    id: 'rg:2002',
    name: 'Max',
    breed: 'Beagle',
    photo: null,
    savedAt: 1000,
  },
];

describe('SavedComponent', () => {
  let fixture: ComponentFixture<SavedComponent>;
  let component: SavedComponent;
  let favoritesSignal: WritableSignal<FavoriteDog[]>;
  let clearSpy: ReturnType<typeof vi.fn>;
  let asDogSpy: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    favoritesSignal = signal<FavoriteDog[]>([]);
    clearSpy = vi.fn();
    asDogSpy = vi.fn((fav: FavoriteDog): Dog => {
      if (fav.snapshot) return fav.snapshot;
      return {
        id: fav.id,
        provider: 'Favorite',
        name: fav.name,
        breed: fav.breed,
        photos: fav.photo ? [fav.photo] : [],
        organizationName: 'Saved dog',
      };
    });

    const mockFavoritesService = {
      favorites: computed(() => favoritesSignal()),
      count: computed(() => favoritesSignal().length),
      clear: clearSpy,
      asDog: asDogSpy,
      isFavorite: () => true,
      toggle: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [SavedComponent],
      providers: [
        provideRouter([]),
        { provide: FavoritesService, useValue: mockFavoritesService },
        { provide: PLATFORM_ID, useValue: 'browser' },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SavedComponent);
    component = fixture.componentInstance;
  });

  describe('empty state', () => {
    it('shows empty state when no favorites', () => {
      fixture.detectChanges();
      const el: HTMLElement = fixture.nativeElement;

      expect(el.querySelector('.empty-state')).toBeTruthy();
      expect(el.textContent).toContain('No saved dogs yet');
      expect(el.querySelector('a[href="/search"]')).toBeTruthy();
    });

    it('does not show dogs grid when empty', () => {
      fixture.detectChanges();
      const el: HTMLElement = fixture.nativeElement;

      expect(el.querySelector('.dogs-grid')).toBeFalsy();
    });
  });

  describe('with favorites', () => {
    beforeEach(() => {
      favoritesSignal.set(mockFavorites);
      fixture.detectChanges();
    });

    it('shows the favorites count', () => {
      const el: HTMLElement = fixture.nativeElement;
      expect(el.querySelector('.count')?.textContent).toContain('2 saved dogs');
    });

    it('renders a card for each favorite', () => {
      const el: HTMLElement = fixture.nativeElement;
      const cards = el.querySelectorAll('app-dog-card');
      expect(cards.length).toBe(2);
      expect(asDogSpy).toHaveBeenCalled();
    });

    it('displays dog name and breed', () => {
      const el: HTMLElement = fixture.nativeElement;
      expect(el.textContent).toContain('Luna');
      expect(el.textContent).toContain('Labrador');
      expect(el.textContent).toContain('Max');
      expect(el.textContent).toContain('Beagle');
    });

    it('links to dog detail page', () => {
      const el: HTMLElement = fixture.nativeElement;
      const link = el.querySelector('a[href="/dogs/rg:1001"]');
      expect(link).toBeTruthy();
    });

    it('shows clear all button', () => {
      const el: HTMLElement = fixture.nativeElement;
      expect(el.querySelector('.btn-clear')).toBeTruthy();
    });
  });

  describe('clearAll()', () => {
    it('calls favorites service clear method on confirmation', () => {
      vi.spyOn(window, 'confirm').mockReturnValue(true);
      component.clearAll();
      expect(clearSpy).toHaveBeenCalled();
    });

    it('does not clear when user cancels confirmation', () => {
      vi.spyOn(window, 'confirm').mockReturnValue(false);
      component.clearAll();
      expect(clearSpy).not.toHaveBeenCalled();
    });
  });

  describe('singular/plural count', () => {
    it('shows singular when count is 1', () => {
      favoritesSignal.set([mockFavorites[0]]);
      fixture.detectChanges();
      const el: HTMLElement = fixture.nativeElement;
      expect(el.querySelector('.count')?.textContent).toContain('1 saved dog');
      expect(el.querySelector('.count')?.textContent).not.toContain('dogs');
    });
  });
});
