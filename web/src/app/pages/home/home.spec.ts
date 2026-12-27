import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { Dog, DogSearchResult } from '../../core/dog';
import { DogService } from '../../core/dog.service';
import { HomeComponent } from './home';

const mockDog: Dog = {
  id: 'rg:1001',
  provider: 'Mock',
  name: 'Luna',
  photos: [],
  organizationName: 'Test Rescue',
};

describe('HomeComponent', () => {
  let searchSpy: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    searchSpy = vi.fn().mockReturnValue(
      of<DogSearchResult>({
        items: [mockDog],
        total: 12,
        page: 1,
        limit: 6,
      }),
    );

    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [
        provideRouter([]),
        { provide: DogService, useValue: { search: searchSpy } },
      ],
    }).compileComponents();
  });

  it('loads featured dogs near St. Pete on init', () => {
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();

    expect(searchSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        postalCode: '33701',
        distance: 25,
        limit: 6,
      }),
    );
    expect(fixture.componentInstance.featuredDogs()).toEqual([mockDog]);
    expect(fixture.componentInstance.featuredTotal()).toBe(12);
    expect(fixture.componentInstance.featuredLoading()).toBe(false);
  });

  it('navigates to search with zip and filters from the hero form', () => {
    const fixture = TestBed.createComponent(HomeComponent);
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture.detectChanges();

    const component = fixture.componentInstance;
    component.postalCode = '33701';
    component.distance = 50;
    component.size = 'Medium';
    component.submitHeroSearch();

    expect(navigateSpy).toHaveBeenCalledWith(['/search'], {
      queryParams: {
        zip: '33701',
        distance: 50,
        size: 'Medium',
      },
    });
  });

  it('blocks invalid zip submission', () => {
    const fixture = TestBed.createComponent(HomeComponent);
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigate');
    fixture.detectChanges();

    const component = fixture.componentInstance;
    component.postalCode = '12';
    component.submitHeroSearch();

    expect(component.zipInvalid()).toBe(true);
    expect(navigateSpy).not.toHaveBeenCalled();
  });

  it('shows a graceful fallback when featured search fails', () => {
    searchSpy.mockReturnValue(throwError(() => new Error('cold start')));
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.featuredError()).toContain('waking up');
    expect(fixture.componentInstance.featuredDogs()).toEqual([]);
    expect(fixture.componentInstance.featuredLoading()).toBe(false);
  });
});
