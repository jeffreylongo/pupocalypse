import { TestBed } from '@angular/core/testing';
import { provideRouter, ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { Dog, DogSearchResult } from '../../core/dog';
import { DogService } from '../../core/dog.service';
import { SearchComponent } from './search';

const mockDog: Dog = {
  id: 'rg:1001',
  provider: 'Mock',
  name: 'Luna',
  photos: [],
  organizationName: 'Test Rescue',
};

const liveDog: Dog = {
  id: 'rg:2001',
  provider: 'RescueGroups',
  name: 'Max',
  photos: [],
  organizationName: 'Real Shelter',
};

describe('SearchComponent', () => {
  let searchSpy: ReturnType<typeof vi.fn>;
  let routerSpy: { navigate: ReturnType<typeof vi.fn> };
  let queryParams: Record<string, string>;

  function createComponent(): SearchComponent {
    const fixture = TestBed.createComponent(SearchComponent);
    fixture.detectChanges();
    return fixture.componentInstance;
  }

  function mockResult(
    overrides: Partial<DogSearchResult> = {},
  ): DogSearchResult {
    return { items: [], total: 0, page: 1, limit: 20, ...overrides };
  }

  let warmupSpy: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    searchSpy = vi.fn();
    warmupSpy = vi.fn().mockReturnValue(of({ status: 'ok' }));
    routerSpy = { navigate: vi.fn() };
    queryParams = {};

    await TestBed.configureTestingModule({
      imports: [SearchComponent],
      providers: [
        provideRouter([]),
        { provide: DogService, useValue: { search: searchSpy, warmup: warmupSpy } },
        { provide: Router, useValue: routerSpy },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { queryParams } },
        },
      ],
    }).compileComponents();
  });

  it('warms up the API on load', () => {
    createComponent();
    expect(warmupSpy).toHaveBeenCalled();
  });

  describe('ZIP validation', () => {
    it('requires a zip before calling the API', () => {
      const component = createComponent();
      component.postalCode = '   ';
      component.submit();
      expect(component.submittedWithoutZip()).toBe(true);
      expect(searchSpy).not.toHaveBeenCalled();
    });

    it('validates that zip is exactly 5 digits', () => {
      const component = createComponent();

      expect(component.validateZip('33701')).toBe(true);
      expect(component.validateZip('12345')).toBe(true);
      expect(component.validateZip('00000')).toBe(true);

      expect(component.validateZip('1234')).toBe(false);
      expect(component.validateZip('123456')).toBe(false);
      expect(component.validateZip('1234a')).toBe(false);
      expect(component.validateZip('abcde')).toBe(false);
      expect(component.validateZip('33701-1234')).toBe(false);
      expect(component.validateZip('')).toBe(false);
      expect(component.validateZip('  ')).toBe(false);
    });

    it('shows inline error for invalid zip on submit', () => {
      const component = createComponent();
      component.postalCode = '1234';
      component.submit();

      expect(component.zipInvalid()).toBe(true);
      expect(component.submittedWithoutZip()).toBe(false);
      expect(searchSpy).not.toHaveBeenCalled();
    });

    it('shows inline feedback while typing invalid zip', () => {
      const component = createComponent();
      component.postalCode = '123';
      component.onZipInput();
      expect(component.zipInvalid()).toBe(true);

      component.postalCode = '12345';
      component.onZipInput();
      expect(component.zipInvalid()).toBe(false);
    });
  });

  describe('search execution', () => {
    it('searches when a valid zip is provided', () => {
      searchSpy.mockReturnValue(of(mockResult()));
      const component = createComponent();
      component.postalCode = '33701';
      component.submit();

      expect(component.submittedWithoutZip()).toBe(false);
      expect(component.zipInvalid()).toBe(false);
      expect(searchSpy).toHaveBeenCalled();
      const arg = searchSpy.mock.calls[0][0];
      expect(arg.postalCode).toBe('33701');
    });

    it('passes all filters to the search service', () => {
      searchSpy.mockReturnValue(of(mockResult()));
      const component = createComponent();
      component.postalCode = '33701';
      component.distance = 50;
      component.breed = 'Labrador';
      component.age = 'Adult';
      component.size = 'Large';
      component.sex = 'Male';
      component.submit();

      const arg = searchSpy.mock.calls[0][0];
      expect(arg).toEqual({
        postalCode: '33701',
        distance: 50,
        breed: 'Labrador',
        age: 'Adult',
        size: 'Large',
        sex: 'Male',
        page: 1,
        limit: 20,
      });
    });

    it('resets page to 1 on new search', () => {
      searchSpy.mockReturnValue(of(mockResult({ page: 1 })));
      const component = createComponent();
      component.postalCode = '33701';
      component.page = 5;
      component.submit();

      expect(component.page).toBe(1);
    });
  });

  describe('URL query params', () => {
    it('initializes from URL params and auto-searches', () => {
      queryParams['zip'] = '90210';
      queryParams['distance'] = '100';
      queryParams['breed'] = 'Poodle';
      queryParams['age'] = 'Young';
      queryParams['size'] = 'Medium';
      queryParams['sex'] = 'Female';
      queryParams['page'] = '3';

      searchSpy.mockReturnValue(of(mockResult({ page: 3 })));
      const component = createComponent();

      expect(component.postalCode).toBe('90210');
      expect(component.distance).toBe(100);
      expect(component.breed).toBe('Poodle');
      expect(component.age).toBe('Young');
      expect(component.size).toBe('Medium');
      expect(component.sex).toBe('Female');
      expect(component.page).toBe(3);
      expect(searchSpy).toHaveBeenCalled();
    });

    it('does not auto-search if zip is missing', () => {
      queryParams['breed'] = 'Poodle';
      createComponent();
      expect(searchSpy).not.toHaveBeenCalled();
    });

    it('does not auto-search if zip is invalid', () => {
      queryParams['zip'] = 'invalid';
      createComponent();
      expect(searchSpy).not.toHaveBeenCalled();
    });

    it('syncs params to URL on search', () => {
      searchSpy.mockReturnValue(of(mockResult()));
      const component = createComponent();
      component.postalCode = '33701';
      component.distance = 25;
      component.breed = 'Beagle';
      component.submit();

      expect(routerSpy.navigate).toHaveBeenCalledWith([], {
        relativeTo: expect.anything(),
        queryParams: {
          zip: '33701',
          distance: '25',
          breed: 'Beagle',
          age: null,
          size: null,
          sex: null,
          page: null,
        },
        replaceUrl: true,
      });
    });

    it('includes page in URL when page > 1', () => {
      searchSpy.mockReturnValue(of(mockResult({ page: 1, total: 100 })));
      const component = createComponent();
      component.postalCode = '33701';
      component.submit();
      searchSpy.mockClear();
      routerSpy.navigate.mockClear();

      searchSpy.mockReturnValue(of(mockResult({ page: 2, total: 100 })));
      component.goToPage(2);

      expect(routerSpy.navigate).toHaveBeenCalledWith(
        [],
        expect.objectContaining({
          queryParams: expect.objectContaining({ page: '2' }),
        }),
      );
    });
  });

  describe('cold-start detection', () => {
    it('detects network timeout (status 0) as cold start', () => {
      const component = createComponent();
      expect(
        component['detectColdStartError']({ status: 0 }),
      ).toBe(true);
    });

    it('detects 504 Gateway Timeout as cold start', () => {
      const component = createComponent();
      expect(
        component['detectColdStartError']({ status: 504 }),
      ).toBe(true);
    });

    it('detects 503 Service Unavailable as cold start', () => {
      const component = createComponent();
      expect(
        component['detectColdStartError']({ status: 503 }),
      ).toBe(true);
    });

    it('detects TimeoutError name as cold start', () => {
      const component = createComponent();
      expect(
        component['detectColdStartError']({ name: 'TimeoutError' }),
      ).toBe(true);
    });

    it('detects timeout message as cold start', () => {
      const component = createComponent();
      expect(
        component['detectColdStartError']({
          message: 'Request timeout exceeded',
        }),
      ).toBe(true);
    });

    it('does not flag regular 400 errors as cold start', () => {
      const component = createComponent();
      expect(
        component['detectColdStartError']({ status: 400 }),
      ).toBe(false);
    });

    it('sets isColdStartError on timeout-like errors', () => {
      searchSpy.mockReturnValue(throwError(() => ({ status: 504 })));
      const component = createComponent();
      component.postalCode = '33701';
      component.submit();

      expect(component.isColdStartError()).toBe(true);
      expect(component.error()).toContain('waking up');
    });

    it('does not set isColdStartError on regular errors', () => {
      searchSpy.mockReturnValue(
        throwError(() => ({
          status: 400,
          error: { error: 'Bad request' },
        })),
      );
      const component = createComponent();
      component.postalCode = '33701';
      component.submit();

      expect(component.isColdStartError()).toBe(false);
      expect(component.error()).toBe('Bad request');
    });
  });

  describe('pagination', () => {
    it('computes totalPages correctly', () => {
      searchSpy.mockReturnValue(of(mockResult({ total: 100, limit: 20 })));
      const component = createComponent();
      component.postalCode = '33701';
      component.submit();

      expect(component.totalPages()).toBe(5);
    });

    it('computes totalPages as 0 when no results', () => {
      searchSpy.mockReturnValue(of(mockResult({ total: 0, limit: 20 })));
      const component = createComponent();
      component.postalCode = '33701';
      component.submit();

      expect(component.totalPages()).toBe(0);
    });

    it('handles partial last page', () => {
      searchSpy.mockReturnValue(of(mockResult({ total: 45, limit: 20 })));
      const component = createComponent();
      component.postalCode = '33701';
      component.submit();

      expect(component.totalPages()).toBe(3);
    });

    it('goToPage updates page and triggers search', () => {
      searchSpy.mockReturnValue(of(mockResult({ total: 100, page: 1 })));
      const component = createComponent();
      component.postalCode = '33701';
      component.submit();
      searchSpy.mockClear();

      searchSpy.mockReturnValue(of(mockResult({ total: 100, page: 2 })));
      component.goToPage(2);

      expect(component.page).toBe(2);
      expect(searchSpy).toHaveBeenCalledWith(
        expect.objectContaining({ page: 2 }),
      );
    });

    it('goToPage does nothing for invalid page numbers', () => {
      searchSpy.mockReturnValue(of(mockResult({ total: 100 })));
      const component = createComponent();
      component.postalCode = '33701';
      component.submit();
      searchSpy.mockClear();

      component.goToPage(0);
      component.goToPage(-1);
      component.goToPage(100);

      expect(searchSpy).not.toHaveBeenCalled();
    });

    it('goToPage does nothing if already on that page', () => {
      searchSpy.mockReturnValue(of(mockResult({ total: 100, page: 1 })));
      const component = createComponent();
      component.postalCode = '33701';
      component.submit();
      searchSpy.mockClear();

      component.goToPage(1);
      expect(searchSpy).not.toHaveBeenCalled();
    });

    it('generates correct page numbers with ellipsis', () => {
      searchSpy.mockReturnValue(of(mockResult({ total: 200, limit: 20, page: 1 })));
      const component = createComponent();
      component.postalCode = '33701';
      component.submit();

      searchSpy.mockReturnValue(of(mockResult({ total: 200, limit: 20, page: 5 })));
      component.goToPage(5);

      const pages = component.pageNumbers();
      expect(pages).toEqual([1, 'ellipsis', 3, 4, 5, 6, 7, 'ellipsis', 10]);
    });

    it('generates page numbers without ellipsis for few pages', () => {
      searchSpy.mockReturnValue(of(mockResult({ total: 60, limit: 20 })));
      const component = createComponent();
      component.postalCode = '33701';
      component.submit();

      const pages = component.pageNumbers();
      expect(pages).toEqual([1, 2, 3]);
    });
  });

  describe('retry functionality', () => {
    it('retry() triggers a new search', () => {
      searchSpy.mockReturnValue(throwError(() => ({ status: 504 })));
      const component = createComponent();
      component.postalCode = '33701';
      component.submit();

      expect(component.error()).toBeTruthy();
      searchSpy.mockClear();
      searchSpy.mockReturnValue(of(mockResult({ total: 10 })));

      component.retry();

      expect(searchSpy).toHaveBeenCalled();
    });
  });

  describe('photo handling', () => {
    it('returns first photo from dog.photos', () => {
      const component = createComponent();
      const dog = {
        id: '1',
        provider: 'rg',
        name: 'Buddy',
        photos: ['photo1.jpg', 'photo2.jpg'],
        organizationName: 'Test Shelter',
      };
      expect(component.photo(dog)).toBe('photo1.jpg');
    });

    it('returns null when no photos', () => {
      const component = createComponent();
      const dog = {
        id: '1',
        provider: 'rg',
        name: 'Buddy',
        photos: [],
        organizationName: 'Test Shelter',
      };
      expect(component.photo(dog)).toBeNull();
    });

    it('returns null when photos undefined', () => {
      const component = createComponent();
      const dog = {
        id: '1',
        provider: 'rg',
        name: 'Buddy',
        photos: undefined as unknown as string[],
        organizationName: 'Test Shelter',
      };
      expect(component.photo(dog)).toBeNull();
    });
  });

  describe('mock data detection', () => {
    it('detects mock data when provider is Mock', () => {
      const mockResult: DogSearchResult = {
        items: [mockDog],
        total: 1,
        page: 1,
        limit: 20,
      };
      searchSpy.mockReturnValue(of(mockResult));

      const fixture = TestBed.createComponent(SearchComponent);
      fixture.detectChanges();
      const component = fixture.componentInstance;
      component.postalCode = '33701';
      component.submit();

      expect(component.isMockData()).toBe(true);
    });

    it('does not flag live data as mock', () => {
      const liveResult: DogSearchResult = {
        items: [liveDog],
        total: 1,
        page: 1,
        limit: 20,
      };
      searchSpy.mockReturnValue(of(liveResult));

      const fixture = TestBed.createComponent(SearchComponent);
      fixture.detectChanges();
      const component = fixture.componentInstance;
      component.postalCode = '33701';
      component.submit();

      expect(component.isMockData()).toBe(false);
    });

    it('returns false when there are no results', () => {
      const fixture = TestBed.createComponent(SearchComponent);
      fixture.detectChanges();
      const component = fixture.componentInstance;
      expect(component.isMockData()).toBe(false);
    });

    it('detects mock data even when mixed with live data', () => {
      const mixedResult: DogSearchResult = {
        items: [liveDog, mockDog],
        total: 2,
        page: 1,
        limit: 20,
      };
      searchSpy.mockReturnValue(of(mixedResult));

      const fixture = TestBed.createComponent(SearchComponent);
      fixture.detectChanges();
      const component = fixture.componentInstance;
      component.postalCode = '33701';
      component.submit();

      expect(component.isMockData()).toBe(true);
    });

    it('renders the mock data banner when mock data is detected', () => {
      const mockResult: DogSearchResult = {
        items: [mockDog],
        total: 1,
        page: 1,
        limit: 20,
      };
      searchSpy.mockReturnValue(of(mockResult));

      const fixture = TestBed.createComponent(SearchComponent);
      fixture.detectChanges();
      const component = fixture.componentInstance;
      component.postalCode = '33701';
      component.submit();
      fixture.detectChanges();

      const banner = fixture.nativeElement.querySelector('app-mock-data-banner');
      expect(banner).toBeTruthy();
    });

    it('does not render the banner when live data is shown', () => {
      const liveResult: DogSearchResult = {
        items: [liveDog],
        total: 1,
        page: 1,
        limit: 20,
      };
      searchSpy.mockReturnValue(of(liveResult));

      const fixture = TestBed.createComponent(SearchComponent);
      fixture.detectChanges();
      const component = fixture.componentInstance;
      component.postalCode = '33701';
      component.submit();
      fixture.detectChanges();

      const banner = fixture.nativeElement.querySelector('app-mock-data-banner');
      expect(banner).toBeFalsy();
    });
  });
});
