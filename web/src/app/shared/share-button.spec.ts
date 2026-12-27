import { TestBed, ComponentFixture } from '@angular/core/testing';
import { PLATFORM_ID } from '@angular/core';
import { ShareButtonComponent } from './share-button';

describe('ShareButtonComponent', () => {
  let fixture: ComponentFixture<ShareButtonComponent>;
  let component: ShareButtonComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShareButtonComponent],
      providers: [
        { provide: PLATFORM_ID, useValue: 'browser' },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ShareButtonComponent);
    component = fixture.componentInstance;
    component.title = 'Luna';
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders share button with correct label', () => {
    fixture.detectChanges();
    const btn = fixture.nativeElement.querySelector('.share-btn');
    expect(btn.textContent).toContain('Share');
  });

  it('has correct aria-label', () => {
    fixture.detectChanges();
    const btn = fixture.nativeElement.querySelector('.share-btn');
    expect(btn.getAttribute('aria-label')).toBe('Share Luna');
  });

  describe('copy to clipboard', () => {
    beforeEach(() => {
      Object.defineProperty(navigator, 'share', { value: undefined, writable: true });
    });

    it('copies URL to clipboard when share is not available', async () => {
      const writeTextMock = vi.fn().mockResolvedValue(undefined);
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: writeTextMock },
        writable: true,
      });

      component.url = 'https://pupocalypse.org/dogs/1';
      fixture.detectChanges();

      await component.share();

      expect(writeTextMock).toHaveBeenCalledWith('https://pupocalypse.org/dogs/1');
    });

    it('shows "Link Copied!" after copying', async () => {
      const writeTextMock = vi.fn().mockResolvedValue(undefined);
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: writeTextMock },
        writable: true,
      });

      fixture.detectChanges();
      await component.share();
      fixture.detectChanges();

      expect(component.copied()).toBe(true);
      const btn = fixture.nativeElement.querySelector('.share-btn');
      expect(btn.textContent).toContain('Link Copied!');
    });

    it('uses window.location.href when url input is empty', async () => {
      const writeTextMock = vi.fn().mockResolvedValue(undefined);
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: writeTextMock },
        writable: true,
      });

      component.url = '';
      fixture.detectChanges();

      await component.share();

      expect(writeTextMock).toHaveBeenCalled();
      const calledUrl = writeTextMock.mock.calls[0][0];
      expect(calledUrl).toBeTruthy();
    });
  });

  describe('native share', () => {
    it('uses native share when available', async () => {
      const shareMock = vi.fn().mockResolvedValue(undefined);
      const canShareMock = vi.fn().mockReturnValue(true);
      Object.defineProperty(navigator, 'share', { value: shareMock, writable: true });
      Object.defineProperty(navigator, 'canShare', { value: canShareMock, writable: true });

      component.url = 'https://pupocalypse.org/dogs/1';
      fixture.detectChanges();

      await component.share();

      expect(shareMock).toHaveBeenCalledWith({
        title: 'Luna',
        text: 'Check out Luna on Pupocalypse!',
        url: 'https://pupocalypse.org/dogs/1',
      });
    });

    it('falls back to clipboard when native share fails', async () => {
      const shareMock = vi.fn().mockRejectedValue(new Error('User cancelled'));
      const canShareMock = vi.fn().mockReturnValue(true);
      const writeTextMock = vi.fn().mockResolvedValue(undefined);
      
      Object.defineProperty(navigator, 'share', { value: shareMock, writable: true });
      Object.defineProperty(navigator, 'canShare', { value: canShareMock, writable: true });
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: writeTextMock },
        writable: true,
      });

      component.url = 'https://pupocalypse.org/dogs/1';
      fixture.detectChanges();

      await component.share();

      expect(writeTextMock).toHaveBeenCalledWith('https://pupocalypse.org/dogs/1');
    });
  });
});

describe('ShareButtonComponent (server-side)', () => {
  it('does nothing when not in browser', async () => {
    await TestBed.configureTestingModule({
      imports: [ShareButtonComponent],
      providers: [
        { provide: PLATFORM_ID, useValue: 'server' },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(ShareButtonComponent);
    const component = fixture.componentInstance;
    component.title = 'Luna';
    fixture.detectChanges();

    await expect(component.share()).resolves.not.toThrow();
  });
});
