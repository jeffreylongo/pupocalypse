import { TestBed } from '@angular/core/testing';
import { PLATFORM_ID } from '@angular/core';
import { DogCacheService } from './dog-cache.service';
import { Dog } from './dog';

const dog: Dog = {
  id: 'rg:1',
  provider: 'Mock',
  name: 'Buddy',
  photos: [],
  organizationName: 'Shelter',
};

describe('DogCacheService', () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  function createService(): DogCacheService {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [DogCacheService, { provide: PLATFORM_ID, useValue: 'browser' }],
    });
    return TestBed.inject(DogCacheService);
  }

  it('remembers and returns a dog', () => {
    const service = createService();
    service.remember(dog);
    expect(service.get('rg:1')?.name).toBe('Buddy');
  });

  it('persists dogs in sessionStorage across service instances', () => {
    const first = createService();
    first.remember(dog);

    const second = createService();
    expect(second.get('rg:1')?.name).toBe('Buddy');
  });

  it('returns null for unknown ids', () => {
    const service = createService();
    expect(service.get('missing')).toBeNull();
  });
});
