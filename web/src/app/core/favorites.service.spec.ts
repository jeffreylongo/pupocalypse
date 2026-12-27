import { TestBed } from '@angular/core/testing';
import { PLATFORM_ID } from '@angular/core';
import { FavoritesService, FavoriteDog } from './favorites.service';
import { Dog } from './dog';

const mockDog: Dog = {
  id: 'rg:1001',
  provider: 'Mock',
  name: 'Luna',
  breed: 'Labrador Retriever',
  age: 'Young',
  sex: 'Female',
  size: 'Large',
  photos: ['/assets/dog1.jpg', '/assets/dog1b.jpg'],
  organizationName: 'Test Rescue',
  city: 'St. Petersburg',
  state: 'FL',
};

const anotherDog: Dog = {
  id: 'rg:2002',
  provider: 'Mock',
  name: 'Max',
  breed: 'Beagle',
  age: 'Adult',
  sex: 'Male',
  size: 'Medium',
  photos: [],
  organizationName: 'Another Rescue',
};

describe('FavoritesService', () => {
  let service: FavoritesService;
  let localStorageMock: { [key: string]: string };

  beforeEach(() => {
    localStorageMock = {};

    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(
      (key: string) => localStorageMock[key] ?? null
    );
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(
      (key: string, value: string) => {
        localStorageMock[key] = value;
      }
    );
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(
      (key: string) => {
        delete localStorageMock[key];
      }
    );

    TestBed.configureTestingModule({
      providers: [
        FavoritesService,
        { provide: PLATFORM_ID, useValue: 'browser' },
      ],
    });
    service = TestBed.inject(FavoritesService);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('initial state', () => {
    it('starts with empty favorites when localStorage is empty', () => {
      expect(service.count()).toBe(0);
      expect(service.favorites()).toEqual([]);
    });

    it('loads existing favorites from localStorage', () => {
      const existing: FavoriteDog[] = [
        { id: 'rg:1001', name: 'Luna', breed: 'Lab', photo: null, savedAt: 1000 },
      ];
      localStorageMock['pupocalypse_favorites'] = JSON.stringify(existing);

      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          FavoritesService,
          { provide: PLATFORM_ID, useValue: 'browser' },
        ],
      });
      const freshService = TestBed.inject(FavoritesService);
      expect(freshService.count()).toBe(1);
      expect(freshService.favorites()[0].name).toBe('Luna');
    });
  });

  describe('add()', () => {
    it('adds a dog to favorites', () => {
      service.add(mockDog);

      expect(service.count()).toBe(1);
      expect(service.isFavorite(mockDog.id)).toBe(true);
    });

    it('stores the correct dog data', () => {
      service.add(mockDog);
      const favorite = service.favorites()[0];

      expect(favorite.id).toBe(mockDog.id);
      expect(favorite.name).toBe(mockDog.name);
      expect(favorite.breed).toBe(mockDog.breed);
      expect(favorite.photo).toBe(mockDog.photos[0]);
      expect(favorite.savedAt).toBeGreaterThan(0);
      expect(favorite.snapshot).toEqual(mockDog);
      expect(service.getSnapshot(mockDog.id)?.name).toBe('Luna');
    });

    it('handles dogs without photos', () => {
      service.add(anotherDog);
      const favorite = service.favorites()[0];

      expect(favorite.photo).toBeNull();
    });

    it('persists to localStorage', () => {
      service.add(mockDog);

      const stored = JSON.parse(localStorageMock['pupocalypse_favorites']);
      expect(stored).toHaveLength(1);
      expect(stored[0].id).toBe(mockDog.id);
    });
  });

  describe('remove()', () => {
    it('removes a dog from favorites', () => {
      service.add(mockDog);
      expect(service.isFavorite(mockDog.id)).toBe(true);

      service.remove(mockDog.id);
      expect(service.isFavorite(mockDog.id)).toBe(false);
      expect(service.count()).toBe(0);
    });

    it('does not error when removing non-existent dog', () => {
      expect(() => service.remove('nonexistent')).not.toThrow();
    });

    it('persists removal to localStorage', () => {
      service.add(mockDog);
      service.remove(mockDog.id);

      const stored = JSON.parse(localStorageMock['pupocalypse_favorites']);
      expect(stored).toHaveLength(0);
    });
  });

  describe('toggle()', () => {
    it('adds dog when not favorited', () => {
      const result = service.toggle(mockDog);

      expect(result).toBe(true);
      expect(service.isFavorite(mockDog.id)).toBe(true);
    });

    it('removes dog when already favorited', () => {
      service.add(mockDog);
      const result = service.toggle(mockDog);

      expect(result).toBe(false);
      expect(service.isFavorite(mockDog.id)).toBe(false);
    });
  });

  describe('clear()', () => {
    it('removes all favorites', () => {
      service.add(mockDog);
      service.add(anotherDog);
      expect(service.count()).toBe(2);

      service.clear();
      expect(service.count()).toBe(0);
      expect(service.favorites()).toEqual([]);
    });
  });

  describe('isFavorite()', () => {
    it('returns true for favorited dogs', () => {
      service.add(mockDog);
      expect(service.isFavorite(mockDog.id)).toBe(true);
    });

    it('returns false for non-favorited dogs', () => {
      expect(service.isFavorite(mockDog.id)).toBe(false);
    });
  });

  describe('isFavoriteSignal()', () => {
    it('returns a computed signal that tracks favorite status', () => {
      const isFav = service.isFavoriteSignal(mockDog.id);

      expect(isFav()).toBe(false);

      service.add(mockDog);
      expect(isFav()).toBe(true);

      service.remove(mockDog.id);
      expect(isFav()).toBe(false);
    });
  });

  describe('favorites ordering', () => {
    it('returns favorites sorted by savedAt descending (newest first)', async () => {
      service.add(mockDog);
      await new Promise((r) => setTimeout(r, 10));
      service.add(anotherDog);

      const favorites = service.favorites();
      expect(favorites[0].id).toBe(anotherDog.id);
      expect(favorites[1].id).toBe(mockDog.id);
    });
  });
});

describe('FavoritesService (server-side)', () => {
  it('does not access localStorage when not in browser', () => {
    const getItemSpy = vi.spyOn(Storage.prototype, 'getItem');
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem');

    TestBed.configureTestingModule({
      providers: [
        FavoritesService,
        { provide: PLATFORM_ID, useValue: 'server' },
      ],
    });
    const service = TestBed.inject(FavoritesService);

    service.add({
      id: 'test',
      provider: 'Mock',
      name: 'Test',
      photos: [],
      organizationName: 'Test',
    });

    expect(getItemSpy).not.toHaveBeenCalled();
    expect(setItemSpy).not.toHaveBeenCalled();

    vi.restoreAllMocks();
  });
});
