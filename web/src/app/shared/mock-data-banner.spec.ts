import { TestBed } from '@angular/core/testing';
import { MockDataBannerComponent } from './mock-data-banner';

describe('MockDataBannerComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MockDataBannerComponent],
    }).compileComponents();
  });

  it('renders the sample listings banner', () => {
    const fixture = TestBed.createComponent(MockDataBannerComponent);
    fixture.detectChanges();
    const nativeElement = fixture.nativeElement as HTMLElement;

    expect(nativeElement.querySelector('.mock-banner')).toBeTruthy();
    expect(nativeElement.textContent).toContain('Sample Listings');
    expect(nativeElement.textContent).toContain('sample previews');
  });

  it('has proper accessibility attributes', () => {
    const fixture = TestBed.createComponent(MockDataBannerComponent);
    fixture.detectChanges();
    const banner = fixture.nativeElement.querySelector('.mock-banner');

    expect(banner.getAttribute('role')).toBe('status');
    expect(banner.getAttribute('aria-live')).toBe('polite');
  });
});
