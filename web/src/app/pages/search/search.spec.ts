import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Subject, of } from 'rxjs';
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
  let warmupSpy: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    searchSpy = vi.fn();
    warmupSpy = vi.fn().mockReturnValue(of({ status: 'ok' }));
    await TestBed.configureTestingModule({
      imports: [SearchComponent],
      providers: [
        provideRouter([]),
        { provide: DogService, useValue: { search: searchSpy, warmup: warmupSpy } },
      ],
    }).compileComponents();
  });

  it('warms up the API on load', () => {
    const fixture = TestBed.createComponent(SearchComponent);
    fixture.detectChanges();
    expect(warmupSpy).toHaveBeenCalled();
  });

  it('requires a zip before calling the API', () => {
    const fixture = TestBed.createComponent(SearchComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    component.postalCode = '   ';
    component.submit();
    expect(component.submittedWithoutZip()).toBe(true);
    expect(searchSpy).not.toHaveBeenCalled();
  });

  it('searches when a zip is provided', () => {
    searchSpy.mockReturnValue(of({ items: [], total: 0, page: 1, limit: 20 }));
    const fixture = TestBed.createComponent(SearchComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    component.postalCode = '33701';
    component.submit();
    expect(component.submittedWithoutZip()).toBe(false);
    expect(searchSpy).toHaveBeenCalled();
    const arg = searchSpy.mock.calls[0][0];
    expect(arg.postalCode).toBe('33701');
  });

  describe('cold start UX', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('shows waking-up message when search takes longer than 2.5s', () => {
      const pending = new Subject<DogSearchResult>();
      searchSpy.mockReturnValue(pending.asObservable());

      const fixture = TestBed.createComponent(SearchComponent);
      fixture.detectChanges();
      const component = fixture.componentInstance;
      component.postalCode = '33701';
      component.submit();
      fixture.detectChanges();

      expect(component.loading()).toBe(true);
      expect(component.wakingUp()).toBe(false);
      expect(fixture.nativeElement.textContent).toContain('Searching…');

      vi.advanceTimersByTime(2500);
      fixture.detectChanges();

      expect(component.wakingUp()).toBe(true);
      expect(fixture.nativeElement.textContent).toContain('Waking up shelter search');

      pending.next({ items: [], total: 0, page: 1, limit: 20 });
      pending.complete();
      fixture.detectChanges();

      expect(component.loading()).toBe(false);
      expect(component.wakingUp()).toBe(false);
    });

    it('does not show waking-up message for a fast search', () => {
      searchSpy.mockReturnValue(of({ items: [], total: 0, page: 1, limit: 20 }));

      const fixture = TestBed.createComponent(SearchComponent);
      fixture.detectChanges();
      const component = fixture.componentInstance;
      component.postalCode = '33701';
      component.submit();
      fixture.detectChanges();

      vi.advanceTimersByTime(2500);
      fixture.detectChanges();

      expect(component.wakingUp()).toBe(false);
      expect(fixture.nativeElement.querySelector('.cold-start')).toBeFalsy();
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
