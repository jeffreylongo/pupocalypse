import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PLATFORM_ID } from '@angular/core';
import { DogCardComponent } from './dog-card';
import { Dog } from '../core/dog';
import { FavoritesService } from '../core/favorites.service';

const mockDog: Dog = {
  id: 'rg:1001',
  provider: 'RescueGroups',
  name: 'Luna',
  breed: 'Labrador Retriever',
  breedSecondary: 'Poodle',
  age: 'Young',
  sex: 'Female',
  size: 'Large',
  city: 'St. Petersburg',
  state: 'FL',
  distanceMiles: 4.1,
  photos: ['/assets/luna.jpg'],
  organizationName: 'Test Rescue',
};

describe('DogCardComponent', () => {
  let fixture: ComponentFixture<DogCardComponent>;
  let component: DogCardComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DogCardComponent],
      providers: [
        provideRouter([]),
        FavoritesService,
        { provide: PLATFORM_ID, useValue: 'browser' },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DogCardComponent);
    component = fixture.componentInstance;
    component.dog = mockDog;
    fixture.detectChanges();
  });

  it('renders name, breed mix, pills, distance, and location', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Luna');
    expect(el.textContent).toContain('Labrador Retriever / Poodle');
    expect(el.textContent).toContain('Young');
    expect(el.textContent).toContain('Female');
    expect(el.textContent).toContain('Large');
    expect(el.textContent).toContain('4.1 mi');
    expect(el.textContent).toContain('St. Petersburg, FL');
    expect(el.textContent).toContain('View details');
  });

  it('links to the dog detail route', () => {
    const el: HTMLElement = fixture.nativeElement;
    const link = el.querySelector('a.dog-card');
    expect(link?.getAttribute('href')).toBe('/dogs/rg:1001');
  });

  it('includes a compact favorite toggle', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('app-heart-toggle')).toBeTruthy();
    expect(el.querySelector('.heart-btn.compact')).toBeTruthy();
  });

  it('falls back to Mixed breed when breed fields are empty', () => {
    const mixedFixture = TestBed.createComponent(DogCardComponent);
    mixedFixture.componentInstance.dog = {
      ...mockDog,
      breed: null,
      breedSecondary: null,
      isMixedBreed: true,
      distanceMiles: null,
      city: null,
      state: null,
      age: null,
      sex: null,
      size: null,
    };
    mixedFixture.detectChanges();
    expect(mixedFixture.nativeElement.textContent).toContain('Mixed breed');
  });
});
