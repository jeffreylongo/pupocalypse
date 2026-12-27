import { TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { provideRouter } from '@angular/router';
import { PLATFORM_ID } from '@angular/core';
import { of, throwError } from 'rxjs';
import { Dog } from '../../core/dog';
import { DogService } from '../../core/dog.service';
import { FavoritesService } from '../../core/favorites.service';
import { DogDetailComponent } from './dog-detail';

const mockDog: Dog = {
  id: 'rg:1001',
  provider: 'Mock',
  name: 'Luna',
  breed: 'Labrador Retriever',
  age: 'Young',
  sex: 'Female',
  size: 'Large',
  photos: ['/assets/PupLogoDraft.png', '/assets/photo2.jpg'],
  organizationName: 'Test Rescue',
  city: 'St. Petersburg',
  state: 'FL',
  sourceUrl: 'https://example.com/luna',
  description: 'A friendly dog looking for a home.',
};

const liveDog: Dog = {
  id: 'rg:2001',
  provider: 'RescueGroups',
  name: 'Max',
  breed: 'Beagle',
  age: 'Adult',
  sex: 'Male',
  size: 'Medium',
  photos: [],
  organizationName: 'Real Shelter',
};

const mockFavoritesService = {
  isFavorite: () => false,
  toggle: vi.fn().mockReturnValue(true),
  add: vi.fn(),
  remove: vi.fn(),
};

describe('DogDetailComponent', () => {
  let getByIdSpy: ReturnType<typeof vi.fn>;

  function createComponent(id: string) {
    TestBed.overrideProvider(ActivatedRoute, {
      useValue: {
        snapshot: { paramMap: { get: () => id } },
      },
    });
    return TestBed.createComponent(DogDetailComponent);
  }

  beforeEach(async () => {
    getByIdSpy = vi.fn();
    await TestBed.configureTestingModule({
      imports: [DogDetailComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: { get: () => 'rg:1001' } } },
        },
        { provide: DogService, useValue: { getById: getByIdSpy } },
        { provide: FavoritesService, useValue: mockFavoritesService },
        { provide: PLATFORM_ID, useValue: 'browser' },
      ],
    }).compileComponents();
  });

  it('displays dog data after loading completes', () => {
    getByIdSpy.mockReturnValue(of(mockDog));
    const fixture = createComponent('rg:1001');
    fixture.detectChanges();
    
    expect(fixture.componentInstance.loading()).toBe(false);
    expect(fixture.componentInstance.dog()?.name).toBe('Luna');
  });

  it('loads and displays dog data', () => {
    getByIdSpy.mockReturnValue(of(mockDog));
    const fixture = createComponent('rg:1001');
    fixture.detectChanges();

    expect(fixture.componentInstance.loading()).toBe(false);
    expect(fixture.componentInstance.dog()).toEqual(mockDog);
  });

  it('shows error when dog is not found', () => {
    getByIdSpy.mockReturnValue(throwError(() => new Error('Not found')));
    const fixture = createComponent('rg:9999');
    fixture.detectChanges();

    expect(fixture.componentInstance.loading()).toBe(false);
    expect(fixture.componentInstance.error()).toContain('That dog could not be found');
  });

  it('shows error when id is missing', () => {
    const fixture = createComponent('');
    fixture.detectChanges();

    expect(fixture.componentInstance.loading()).toBe(false);
    expect(fixture.componentInstance.error()).toBe('Missing dog id.');
    expect(getByIdSpy).not.toHaveBeenCalled();
  });

  describe('mock data detection', () => {
    it('detects mock data when provider is Mock', () => {
      getByIdSpy.mockReturnValue(of(mockDog));
      const fixture = createComponent('rg:1001');
      fixture.detectChanges();

      expect(fixture.componentInstance.isMockData()).toBe(true);
    });

    it('does not flag live data as mock', () => {
      getByIdSpy.mockReturnValue(of(liveDog));
      const fixture = createComponent('rg:2001');
      fixture.detectChanges();

      expect(fixture.componentInstance.isMockData()).toBe(false);
    });

    it('returns false when no dog is loaded', () => {
      getByIdSpy.mockReturnValue(throwError(() => new Error('Not found')));
      const fixture = createComponent('rg:9999');
      fixture.detectChanges();

      expect(fixture.componentInstance.isMockData()).toBe(false);
    });

    it('renders the mock data banner when viewing a mock dog', () => {
      getByIdSpy.mockReturnValue(of(mockDog));
      const fixture = createComponent('rg:1001');
      fixture.detectChanges();

      const banner = fixture.nativeElement.querySelector('app-mock-data-banner');
      expect(banner).toBeTruthy();
    });

    it('does not render the banner when viewing a live dog', () => {
      getByIdSpy.mockReturnValue(of(liveDog));
      const fixture = createComponent('rg:2001');
      fixture.detectChanges();

      const banner = fixture.nativeElement.querySelector('app-mock-data-banner');
      expect(banner).toBeFalsy();
    });
  });

  describe('new components', () => {
    it('renders the photo gallery component', () => {
      getByIdSpy.mockReturnValue(of(mockDog));
      const fixture = createComponent('rg:1001');
      fixture.detectChanges();

      const gallery = fixture.nativeElement.querySelector('app-photo-gallery');
      expect(gallery).toBeTruthy();
    });

    it('renders the heart toggle component', () => {
      getByIdSpy.mockReturnValue(of(mockDog));
      const fixture = createComponent('rg:1001');
      fixture.detectChanges();

      const heartToggle = fixture.nativeElement.querySelector('app-heart-toggle');
      expect(heartToggle).toBeTruthy();
    });

    it('renders the share button component', () => {
      getByIdSpy.mockReturnValue(of(mockDog));
      const fixture = createComponent('rg:1001');
      fixture.detectChanges();

      const shareButton = fixture.nativeElement.querySelector('app-share-button');
      expect(shareButton).toBeTruthy();
    });

    it('renders the adoption info component', () => {
      getByIdSpy.mockReturnValue(of(mockDog));
      const fixture = createComponent('rg:1001');
      fixture.detectChanges();

      const adoptionInfo = fixture.nativeElement.querySelector('app-adoption-info');
      expect(adoptionInfo).toBeTruthy();
    });

    it('shows description section when dog has description', () => {
      getByIdSpy.mockReturnValue(of(mockDog));
      const fixture = createComponent('rg:1001');
      fixture.detectChanges();

      const el: HTMLElement = fixture.nativeElement;
      expect(el.textContent).toContain('About Luna');
      expect(el.textContent).toContain('A friendly dog looking for a home.');
    });

    it('decodes HTML entities in the bio', () => {
      getByIdSpy.mockReturnValue(
        of({
          ...mockDog,
          description: 'Luna can&#39;t wait&nbsp;for a home &amp; yard.',
        }),
      );
      const fixture = createComponent('rg:1001');
      fixture.detectChanges();

      const el: HTMLElement = fixture.nativeElement;
      expect(el.textContent).toContain("Luna can't wait for a home & yard.");
      expect(el.textContent).not.toContain('&#39;');
      expect(el.textContent).not.toContain('&nbsp;');
    });

    it('renders quick-fact badges', () => {
      getByIdSpy.mockReturnValue(
        of({
          ...mockDog,
          breedSecondary: 'Poodle',
          color: 'Yellow',
          distanceMiles: 3.2,
        }),
      );
      const fixture = createComponent('rg:1001');
      fixture.detectChanges();

      const el: HTMLElement = fixture.nativeElement;
      expect(el.querySelector('.facts')).toBeTruthy();
      expect(el.textContent).toContain('Labrador Retriever / Poodle');
      expect(el.textContent).toContain('Yellow');
      expect(el.textContent).toContain('3.2 miles away');
    });

    it('shows Adopt CTA when dog has sourceUrl', () => {
      getByIdSpy.mockReturnValue(of(mockDog));
      const fixture = createComponent('rg:1001');
      fixture.detectChanges();

      const el: HTMLElement = fixture.nativeElement;
      const ctaLink = el.querySelector('.cta-section a.primary');
      expect(ctaLink).toBeTruthy();
      expect(ctaLink?.getAttribute('href')).toBe('https://example.com/luna');
      expect(ctaLink?.getAttribute('rel')).toContain('noopener');
      expect(ctaLink?.textContent).toContain('Adopt / View on Rescue');
    });

    it('shows Contact Rescue when organizationUrl is present', () => {
      const dogWithOrg: Dog = {
        ...mockDog,
        organizationUrl: 'https://example.com/rescue',
      };
      getByIdSpy.mockReturnValue(of(dogWithOrg));
      const fixture = createComponent('rg:1001');
      fixture.detectChanges();

      const el: HTMLElement = fixture.nativeElement;
      const contact = el.querySelector('.cta-section a.contact');
      expect(contact).toBeTruthy();
      expect(contact?.getAttribute('href')).toBe('https://example.com/rescue');
      expect(contact?.textContent).toContain('Contact Rescue');
    });
  });
});
