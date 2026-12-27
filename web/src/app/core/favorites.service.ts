import { Injectable, signal, computed, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Dog } from './dog';

const STORAGE_KEY = 'pupocalypse_favorites';

export interface FavoriteDog {
  id: string;
  name: string;
  breed: string | null;
  photo: string | null;
  savedAt: number;
}

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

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

  add(dog: Dog): void {
    const favorite: FavoriteDog = {
      id: dog.id,
      name: dog.name,
      breed: dog.breed ?? null,
      photo: dog.photos[0] ?? null,
      savedAt: Date.now(),
    };
    const updated = new Map(this.favoritesMap());
    updated.set(dog.id, favorite);
    this.favoritesMap.set(updated);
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
