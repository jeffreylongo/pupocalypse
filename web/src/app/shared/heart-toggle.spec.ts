import { TestBed, ComponentFixture } from '@angular/core/testing';
import { signal, computed } from '@angular/core';
import { HeartToggleComponent } from './heart-toggle';
import { FavoritesService } from '../core/favorites.service';
import { Dog } from '../core/dog';

const mockDog: Dog = {
  id: 'rg:1001',
  provider: 'Mock',
  name: 'Luna',
  breed: 'Labrador',
  photos: ['/assets/luna.jpg'],
  organizationName: 'Test Rescue',
};

describe('HeartToggleComponent', () => {
  let fixture: ComponentFixture<HeartToggleComponent>;
  let component: HeartToggleComponent;
  let isFavoriteSignal: ReturnType<typeof signal<boolean>>;
  let toggleSpy: ReturnType<typeof vi.fn>;
  let isFavoriteSpy: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    isFavoriteSignal = signal(false);
    toggleSpy = vi.fn();
    isFavoriteSpy = vi.fn();

    const mockFavoritesService = {
      isFavorite: isFavoriteSpy.mockImplementation(() => isFavoriteSignal()),
      toggle: toggleSpy,
    };

    await TestBed.configureTestingModule({
      imports: [HeartToggleComponent],
      providers: [
        { provide: FavoritesService, useValue: mockFavoritesService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HeartToggleComponent);
    component = fixture.componentInstance;
    component.dog = mockDog;
  });

  it('shows "Save" label when not favorited', () => {
    isFavoriteSignal.set(false);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.label')?.textContent).toBe('Save');
  });

  it('hides the label in compact mode', () => {
    component.compact = true;
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.label')).toBeNull();
    expect(el.querySelector('.heart-btn.compact')).toBeTruthy();
  });

  it('shows "Saved" label when favorited', () => {
    isFavoriteSignal.set(true);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.label')?.textContent).toBe('Saved');
  });

  it('has active class when favorited', () => {
    isFavoriteSignal.set(true);
    fixture.detectChanges();
    const btn = fixture.nativeElement.querySelector('.heart-btn');
    expect(btn.classList.contains('active')).toBe(true);
  });

  it('calls toggle on click', () => {
    toggleSpy.mockReturnValue(true);
    fixture.detectChanges();

    const btn = fixture.nativeElement.querySelector('.heart-btn');
    btn.click();

    expect(toggleSpy).toHaveBeenCalledWith(mockDog);
  });

  it('emits toggled event with new state', () => {
    toggleSpy.mockReturnValue(true);
    fixture.detectChanges();
    const emitSpy = vi.spyOn(component.toggled, 'emit');

    const btn = fixture.nativeElement.querySelector('.heart-btn');
    btn.click();

    expect(emitSpy).toHaveBeenCalledWith(true);
  });

  it('has correct aria-label when not favorited', () => {
    isFavoriteSignal.set(false);
    fixture.detectChanges();
    const btn = fixture.nativeElement.querySelector('.heart-btn');
    expect(btn.getAttribute('aria-label')).toBe('Save Luna');
  });

  it('has correct aria-label when favorited', () => {
    isFavoriteSignal.set(true);
    fixture.detectChanges();
    const btn = fixture.nativeElement.querySelector('.heart-btn');
    expect(btn.getAttribute('aria-label')).toBe('Remove Luna from saved');
  });

  it('prevents event propagation on click', () => {
    toggleSpy.mockReturnValue(true);
    fixture.detectChanges();

    const mockEvent = new MouseEvent('click', { bubbles: true });
    const stopPropSpy = vi.spyOn(mockEvent, 'stopPropagation');
    const preventDefaultSpy = vi.spyOn(mockEvent, 'preventDefault');

    component.onClick(mockEvent);

    expect(stopPropSpy).toHaveBeenCalled();
    expect(preventDefaultSpy).toHaveBeenCalled();
  });
});
