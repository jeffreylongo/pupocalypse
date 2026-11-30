import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { DogService } from '../../core/dog.service';
import { SearchComponent } from './search';

describe('SearchComponent', () => {
  let searchSpy: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    searchSpy = vi.fn();
    await TestBed.configureTestingModule({
      imports: [SearchComponent],
      providers: [
        provideRouter([]),
        { provide: DogService, useValue: { search: searchSpy } },
      ],
    }).compileComponents();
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
});
