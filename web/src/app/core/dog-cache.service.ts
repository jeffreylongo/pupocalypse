import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Dog } from './dog';

const STORAGE_KEY = 'pupocalypse_dog_cache';
const MAX_CACHED = 80;

@Injectable({ providedIn: 'root' })
export class DogCacheService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  private readonly memory = new Map<string, Dog>();

  constructor() {
    this.hydrateFromStorage();
  }

  remember(dog: Dog): void {
    this.memory.set(dog.id, dog);
    this.persist();
  }

  rememberMany(dogs: Dog[]): void {
    for (const dog of dogs) {
      this.memory.set(dog.id, dog);
    }
    this.persist();
  }

  get(id: string): Dog | null {
    const fromMemory = this.memory.get(id);
    if (fromMemory) {
      return fromMemory;
    }
    this.hydrateFromStorage();
    return this.memory.get(id) ?? null;
  }

  clear(): void {
    this.memory.clear();
    if (this.isBrowser) {
      try {
        sessionStorage.removeItem(STORAGE_KEY);
      } catch {
        // ignore storage failures
      }
    }
  }

  private hydrateFromStorage(): void {
    if (!this.isBrowser) {
      return;
    }
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return;
      }
      const dogs = JSON.parse(raw) as Dog[];
      if (!Array.isArray(dogs)) {
        return;
      }
      for (const dog of dogs) {
        if (dog?.id) {
          this.memory.set(dog.id, dog);
        }
      }
    } catch {
      // ignore corrupt cache
    }
  }

  private persist(): void {
    if (!this.isBrowser) {
      return;
    }
    try {
      const dogs = Array.from(this.memory.values()).slice(-MAX_CACHED);
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(dogs));
    } catch {
      // ignore quota / private mode failures
    }
  }
}
