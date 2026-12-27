import { TestBed, ComponentFixture } from '@angular/core/testing';
import { PhotoGalleryComponent } from './photo-gallery';

describe('PhotoGalleryComponent', () => {
  let fixture: ComponentFixture<PhotoGalleryComponent>;
  let component: PhotoGalleryComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PhotoGalleryComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PhotoGalleryComponent);
    component = fixture.componentInstance;
  });

  describe('with no photos', () => {
    beforeEach(() => {
      component.photos = [];
      fixture.detectChanges();
    });

    it('shows fallback when no photos', () => {
      const el: HTMLElement = fixture.nativeElement;
      expect(el.querySelector('.fallback')).toBeTruthy();
      expect(el.textContent).toContain('No photos available');
    });

    it('does not show navigation buttons', () => {
      const el: HTMLElement = fixture.nativeElement;
      expect(el.querySelector('.nav-btn')).toBeFalsy();
    });

    it('does not show thumbnails', () => {
      const el: HTMLElement = fixture.nativeElement;
      expect(el.querySelector('.thumbnails')).toBeFalsy();
    });
  });

  describe('with single photo', () => {
    beforeEach(() => {
      component.photos = ['/photo1.jpg'];
      component.alt = 'Luna';
      fixture.detectChanges();
    });

    it('shows the photo', () => {
      const el: HTMLElement = fixture.nativeElement;
      const img = el.querySelector('.photo') as HTMLImageElement;
      expect(img).toBeTruthy();
      expect(img.src).toContain('/photo1.jpg');
    });

    it('does not show navigation buttons', () => {
      const el: HTMLElement = fixture.nativeElement;
      expect(el.querySelector('.nav-btn')).toBeFalsy();
    });

    it('does not show thumbnails', () => {
      const el: HTMLElement = fixture.nativeElement;
      expect(el.querySelector('.thumbnails')).toBeFalsy();
    });

    it('does not show counter', () => {
      const el: HTMLElement = fixture.nativeElement;
      expect(el.querySelector('.counter')).toBeFalsy();
    });
  });

  describe('with multiple photos', () => {
    beforeEach(() => {
      component.photos = ['/photo1.jpg', '/photo2.jpg', '/photo3.jpg'];
      component.alt = 'Luna';
      fixture.detectChanges();
    });

    it('shows navigation buttons', () => {
      const el: HTMLElement = fixture.nativeElement;
      expect(el.querySelector('.prev')).toBeTruthy();
      expect(el.querySelector('.next')).toBeTruthy();
    });

    it('shows thumbnails for all photos', () => {
      const el: HTMLElement = fixture.nativeElement;
      const thumbs = el.querySelectorAll('.thumb');
      expect(thumbs.length).toBe(3);
    });

    it('shows photo counter', () => {
      const el: HTMLElement = fixture.nativeElement;
      expect(el.querySelector('.counter')?.textContent).toContain('1 / 3');
    });

    it('disables prev button at first photo', () => {
      const el: HTMLElement = fixture.nativeElement;
      const prev = el.querySelector('.prev') as HTMLButtonElement;
      expect(prev.disabled).toBe(true);
    });

    it('enables next button at first photo', () => {
      const el: HTMLElement = fixture.nativeElement;
      const next = el.querySelector('.next') as HTMLButtonElement;
      expect(next.disabled).toBe(false);
    });
  });

  describe('navigation', () => {
    beforeEach(() => {
      component.photos = ['/photo1.jpg', '/photo2.jpg', '/photo3.jpg'];
      fixture.detectChanges();
    });

    it('advances to next photo on next()', () => {
      component.next();
      fixture.detectChanges();

      expect(component.currentIndex()).toBe(1);
      const counter = fixture.nativeElement.querySelector('.counter');
      expect(counter?.textContent).toContain('2 / 3');
    });

    it('goes back on prev()', () => {
      component.goTo(2);
      component.prev();
      fixture.detectChanges();

      expect(component.currentIndex()).toBe(1);
    });

    it('does not go below 0', () => {
      component.prev();
      expect(component.currentIndex()).toBe(0);
    });

    it('does not exceed photos length', () => {
      component.goTo(2);
      component.next();
      expect(component.currentIndex()).toBe(2);
    });

    it('goTo() changes to specified index', () => {
      component.goTo(2);
      expect(component.currentIndex()).toBe(2);
    });

    it('goTo() ignores invalid indices', () => {
      component.goTo(10);
      expect(component.currentIndex()).toBe(0);

      component.goTo(-1);
      expect(component.currentIndex()).toBe(0);
    });

    it('clicking thumbnail changes photo', () => {
      const el: HTMLElement = fixture.nativeElement;
      const thumbs = el.querySelectorAll('.thumb');
      (thumbs[2] as HTMLButtonElement).click();
      fixture.detectChanges();

      expect(component.currentIndex()).toBe(2);
    });

    it('disables next button at last photo', () => {
      component.goTo(2);
      fixture.detectChanges();

      const el: HTMLElement = fixture.nativeElement;
      const next = el.querySelector('.next') as HTMLButtonElement;
      expect(next.disabled).toBe(true);
    });

    it('enables prev button when not at first', () => {
      component.goTo(1);
      fixture.detectChanges();

      const el: HTMLElement = fixture.nativeElement;
      const prev = el.querySelector('.prev') as HTMLButtonElement;
      expect(prev.disabled).toBe(false);
    });
  });

  describe('alt text', () => {
    it('includes alt text with photo number for multiple photos', () => {
      component.photos = ['/photo1.jpg', '/photo2.jpg'];
      component.alt = 'Luna';
      fixture.detectChanges();

      const img = fixture.nativeElement.querySelector('.photo') as HTMLImageElement;
      expect(img.alt).toContain('Luna');
      expect(img.alt).toContain('Photo 1 of 2');
    });

    it('uses simple alt for single photo', () => {
      component.photos = ['/photo1.jpg'];
      component.alt = 'Luna';
      fixture.detectChanges();

      const img = fixture.nativeElement.querySelector('.photo') as HTMLImageElement;
      expect(img.alt).toBe('Luna');
    });
  });

  describe('error handling', () => {
    it('handles image error by hiding the image', () => {
      component.photos = ['/broken.jpg'];
      fixture.detectChanges();

      const img = fixture.nativeElement.querySelector('.photo') as HTMLImageElement;
      const errorEvent = new Event('error');
      img.dispatchEvent(errorEvent);

      expect(component.currentPhoto()).toBeNull();
    });

    it('shows fallback image on thumbnail error', () => {
      component.photos = ['/photo1.jpg', '/broken.jpg'];
      fixture.detectChanges();

      const thumbImgs = fixture.nativeElement.querySelectorAll('.thumb img');
      const errorEvent = new Event('error');
      (thumbImgs[1] as HTMLImageElement).dispatchEvent(errorEvent);

      expect((thumbImgs[1] as HTMLImageElement).src).toContain('PupLogoDraft.png');
    });
  });

  describe('accessibility', () => {
    beforeEach(() => {
      component.photos = ['/photo1.jpg', '/photo2.jpg'];
      fixture.detectChanges();
    });

    it('thumbnails have tablist role', () => {
      const thumbsContainer = fixture.nativeElement.querySelector('.thumbnails');
      expect(thumbsContainer.getAttribute('role')).toBe('tablist');
    });

    it('thumbnails have tab role', () => {
      const thumbs = fixture.nativeElement.querySelectorAll('.thumb');
      thumbs.forEach((thumb: Element) => {
        expect(thumb.getAttribute('role')).toBe('tab');
      });
    });

    it('active thumbnail has aria-selected true', () => {
      const thumbs = fixture.nativeElement.querySelectorAll('.thumb');
      expect(thumbs[0].getAttribute('aria-selected')).toBe('true');
      expect(thumbs[1].getAttribute('aria-selected')).toBe('false');
    });

    it('nav buttons have aria-labels', () => {
      const prev = fixture.nativeElement.querySelector('.prev');
      const next = fixture.nativeElement.querySelector('.next');
      expect(prev.getAttribute('aria-label')).toBe('Previous photo');
      expect(next.getAttribute('aria-label')).toBe('Next photo');
    });
  });
});
