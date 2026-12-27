import { Component, Input, signal, computed } from '@angular/core';

@Component({
  selector: 'app-photo-gallery',
  standalone: true,
  template: `
    <div class="gallery" [class.has-multiple]="photos.length > 1">
      <div class="main-photo">
        @if (currentPhoto(); as src) {
          <img 
            [src]="src" 
            [alt]="alt + (photos.length > 1 ? ' - Photo ' + (currentIndex() + 1) + ' of ' + photos.length : '')"
            (error)="onImageError($event)"
            class="photo"
          />
        } @else {
          <div class="fallback">
            <img src="assets/PupLogoDraft.png" [alt]="alt + ' - No photo available'" class="fallback-img" />
            <span class="fallback-text">No photos available</span>
          </div>
        }
        
        @if (photos.length > 1) {
          <button 
            class="nav-btn prev" 
            (click)="prev()" 
            [disabled]="currentIndex() === 0"
            aria-label="Previous photo"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <path d="M15 18l-6-6 6-6"/>
            </svg>
          </button>
          <button 
            class="nav-btn next" 
            (click)="next()" 
            [disabled]="currentIndex() === photos.length - 1"
            aria-label="Next photo"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <path d="M9 18l6-6-6-6"/>
            </svg>
          </button>
        }
      </div>
      
      @if (photos.length > 1) {
        <div class="thumbnails" role="tablist" aria-label="Photo thumbnails">
          @for (photo of photos; track $index; let i = $index) {
            <button 
              class="thumb" 
              [class.active]="i === currentIndex()"
              (click)="goTo(i)"
              [attr.aria-selected]="i === currentIndex()"
              [attr.aria-label]="'View photo ' + (i + 1)"
              role="tab"
            >
              <img [src]="photo" [alt]="'Thumbnail ' + (i + 1)" (error)="onThumbError($event)" loading="lazy" />
            </button>
          }
        </div>
        <p class="counter">{{ currentIndex() + 1 }} / {{ photos.length }}</p>
      }
    </div>
  `,
  styles: `
    .gallery {
      position: relative;
    }
    .main-photo {
      position: relative;
      aspect-ratio: 4 / 3;
      overflow: hidden;
      border-radius: 16px;
      background: #1a1a1a;
    }
    .photo {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: opacity 0.2s ease;
    }
    .fallback {
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 12px;
      background: linear-gradient(135deg, #1a1a1a, #121212);
    }
    .fallback-img {
      width: 80px;
      height: 80px;
      opacity: 0.5;
    }
    .fallback-text {
      color: #888;
      font-size: 14px;
    }
    .nav-btn {
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: rgba(0, 0, 0, 0.6);
      border: 1px solid rgba(255, 255, 255, 0.2);
      color: #fff;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;
      z-index: 2;
    }
    .nav-btn:hover:not(:disabled) {
      background: rgba(0, 0, 0, 0.8);
      border-color: rgba(255, 255, 255, 0.4);
    }
    .nav-btn:disabled {
      opacity: 0.3;
      cursor: not-allowed;
    }
    .nav-btn svg {
      width: 20px;
      height: 20px;
    }
    .prev {
      left: 12px;
    }
    .next {
      right: 12px;
    }
    .thumbnails {
      display: flex;
      gap: 8px;
      margin-top: 12px;
      overflow-x: auto;
      padding: 4px 0;
    }
    .thumb {
      flex-shrink: 0;
      width: 64px;
      height: 64px;
      border-radius: 8px;
      overflow: hidden;
      border: 2px solid transparent;
      background: #1a1a1a;
      cursor: pointer;
      padding: 0;
      transition: all 0.2s ease;
    }
    .thumb:hover {
      border-color: rgba(176, 38, 255, 0.5);
    }
    .thumb.active {
      border-color: var(--neon-purple);
      box-shadow: 0 0 12px rgba(176, 38, 255, 0.4);
    }
    .thumb img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .counter {
      text-align: center;
      color: #888;
      font-size: 13px;
      margin: 8px 0 0;
    }
  `,
})
export class PhotoGalleryComponent {
  @Input() photos: string[] = [];
  @Input() alt = 'Dog photo';

  readonly currentIndex = signal(0);
  private readonly failedPhotos = signal<Set<number>>(new Set());

  readonly currentPhoto = computed(() => {
    if (this.photos.length === 0) return null;
    const idx = this.currentIndex();
    if (this.failedPhotos().has(idx)) {
      const firstValid = this.photos.findIndex((_, i) => !this.failedPhotos().has(i));
      return firstValid >= 0 ? this.photos[firstValid] : null;
    }
    return this.photos[idx];
  });

  prev(): void {
    if (this.currentIndex() > 0) {
      this.currentIndex.update((i) => i - 1);
    }
  }

  next(): void {
    if (this.currentIndex() < this.photos.length - 1) {
      this.currentIndex.update((i) => i + 1);
    }
  }

  goTo(index: number): void {
    if (index >= 0 && index < this.photos.length) {
      this.currentIndex.set(index);
    }
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    const idx = this.currentIndex();
    this.failedPhotos.update((set) => {
      const newSet = new Set(set);
      newSet.add(idx);
      return newSet;
    });
    img.style.display = 'none';
  }

  onThumbError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.src = 'assets/PupLogoDraft.png';
    img.style.opacity = '0.5';
  }
}
