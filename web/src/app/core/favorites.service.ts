import { Injectable, signal, computed, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Dog } from './dog';
import { DogCacheService } from './dog-cache.service';

const STORAGE_KEY = 'pupocalypse_favorites';

export interface FavoriteDog {
  id: string;
  name: string;
  breed: string | null;
  breedSecondary?: string | null;
  age?: string | null;
  sex?: string | null;
  size?: string | null;
  city?: string | null;
  state?: string | null;
  distanceMiles?: number | null;
  photo: string | null;
  savedAt: number;
  /** Full dog payload so detail views work without GET /dogs/:id. */
  snapshot?: Dog;
}

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  private readonly cache = inject(DogCacheService);

  private readonly favoritesMap = signal<Map<string, FavoriteDog>>(new Map());

  readonly favorites = computed(() => {
    const map = this.favoritesMap();
    return Array.from(map.values()).sort((a, b) => b.savedAt - a.savedAt);
  });

  readonly count = computed(() => this.favoritesMap().size);

  constructor() {
    this.loadFromStorage();
  }

  isFavorite(dogId: string): boolean {
    return this.favoritesMap().has(dogId);
  }

  isFavoriteSignal(dogId: string) {
    return computed(() => this.favoritesMap().has(dogId));
  }

  getSnapshot(dogId: string): Dog | null {
    return this.favoritesMap().get(dogId)?.snapshot ?? null;
  }

  /** Build a Dog-shaped object from a favorite for card rendering. */
  asDog(favorite: FavoriteDog): Dog {
    if (favorite.snapshot) {
      return favorite.snapshot;
    }
    return {
      id: favorite.id,
      provider: 'Favorite',
      name: favorite.name,
      breed: favorite.breed,
      breedSecondary: favorite.breedSecondary ?? null,
      age: favorite.age ?? null,
      sex: favorite.sex ?? null,
      size: favorite.size ?? null,
      city: favorite.city ?? null,
      state: favorite.state ?? null,
      distanceMiles: favorite.distanceMiles ?? null,
      photos: favorite.photo ? [favorite.photo] : [],
      organizationName: 'Saved dog',
    };
  }

  add(dog: Dog): void {
    const favorite: FavoriteDog = {
      id: dog.id,
      name: dog.name,
      breed: dog.breed ?? null,
      breedSecondary: dog.breedSecondary ?? null,
      age: dog.age ?? null,
      sex: dog.sex ?? null,
      size: dog.size ?? null,
      city: dog.city ?? null,
      state: dog.state ?? null,
      distanceMiles: dog.distanceMiles ?? null,
      photo: dog.photos[0] ?? null,
      savedAt: Date.now(),
      snapshot: dog,
    };
    const updated = new Map(this.favoritesMap());
    updated.set(dog.id, favorite);
    this.favoritesMap.set(updated);
    this.cache.remember(dog);
    this.saveToStorage();
  }

  remove(dogId: string): void {
    const updated = new Map(this.favoritesMap());
    updated.delete(dogId);
    this.favoritesMap.set(updated);
    this.saveToStorage();
  }

  toggle(dog: Dog): boolean {
    if (this.isFavorite(dog.id)) {
      this.remove(dog.id);
      return false;
    } else {
      this.add(dog);
      return true;
    }
  }

  clear(): void {
    this.favoritesMap.set(new Map());
    this.saveToStorage();
  }

  private loadFromStorage(): void {
    if (!this.isBrowser) {
      return;
    }
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const data: FavoriteDog[] = JSON.parse(stored);
        const map = new Map<string, FavoriteDog>();
        for (const fav of data) {
          map.set(fav.id, fav);
          if (fav.snapshot) {
            this.cache.remember(fav.snapshot);
          }
        }
        this.favoritesMap.set(map);
      }
    } catch {
      console.warn('Failed to load favorites from localStorage');
    }
  }

  private saveToStorage(): void {
    if (!this.isBrowser) {
      return;
    }
    try {
      const data = Array.from(this.favoritesMap().values());
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      console.warn('Failed to save favorites to localStorage');
    }
  }
}
