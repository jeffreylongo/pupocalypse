import { TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { Dog } from '../../core/dog';
import { DogService } from '../../core/dog.service';
import { DogDetailComponent } from './dog-detail';

const mockDog: Dog = {
  id: 'rg:1001',
  provider: 'Mock',
  name: 'Luna',
  breed: 'Labrador Retriever',
  age: 'Young',
  sex: 'Female',
  size: 'Large',
  photos: ['/assets/PupLogoDraft.png'],
  organizationName: 'Test Rescue',
  city: 'St. Petersburg',
  state: 'FL',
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
    expect(fixture.componentInstance.error()).toBe('That dog could not be found.');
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
});
