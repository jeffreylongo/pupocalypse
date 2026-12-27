import { Component, Input, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Dog } from '../core/dog';
import { DogCacheService } from '../core/dog-cache.service';
import { HeartToggleComponent } from './heart-toggle';

@Component({
  selector: 'app-dog-card',
  standalone: true,
  imports: [RouterLink, HeartToggleComponent],
  template: `
    <a
      class="dog-card"
      [routerLink]="['/dogs', dog.id]"
      [state]="{ dog }"
      (click)="onOpen()"
    >
      <div class="media">
        @if (photo; as src) {
          <img [src]="src" [alt]="dog.name" (error)="onPhotoError($event)" loading="lazy" />
        }
        <div class="photo-fallback" [class.show]="!photo || photoFailed">
          <svg class="paw-icon" viewBox="0 0 48 48" fill="currentColor" aria-hidden="true">
            <ellipse cx="24" cy="30" rx="10" ry="8"/>
            <circle cx="14" cy="18" r="5"/>
            <circle cx="34" cy="18" r="5"/>
            <circle cx="8" cy="26" r="4"/>
            <circle cx="40" cy="26" r="4"/>
          </svg>
          <span>No photo</span>
        </div>

        <div class="card-heart" (click)="$event.stopPropagation()">
          <app-heart-toggle [dog]="dog" [compact]="true" />
        </div>
      </div>

      <div class="meta">
        <div class="title-row">
          <h3>{{ dog.name }}</h3>
          @if (distanceLabel) {
            <span class="distance">{{ distanceLabel }}</span>
          }
        </div>

        <p class="breed">{{ breedLabel }}</p>

        <div class="pills" aria-label="Dog quick facts">
          @for (pill of pills; track pill) {
            <span class="pill">{{ pill }}</span>
          }
        </div>

        @if (locationLabel) {
          <p class="location">{{ locationLabel }}</p>
        }

        <span class="view-cue">View details</span>
      </div>
    </a>
  `,
  styles: `
    .dog-card {
      display: block;
      text-decoration: none;
      color: inherit;
      background: var(--surface-1, #15181e);
      border: 1px solid var(--hairline, rgba(255, 255, 255, 0.08));
      border-radius: 16px;
      overflow: hidden;
      box-shadow: var(--shadow, 0 18px 40px rgba(0, 0, 0, 0.35));
      transition: transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease;
      height: 100%;
    }
    .dog-card:hover {
      transform: translateY(-3px);
      border-color: var(--hairline-strong, rgba(255, 255, 255, 0.14));
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.45);
    }
    .dog-card:focus-visible {
      outline: 2px solid var(--lime, #b8ff3b);
      outline-offset: 3px;
    }
    .media {
      position: relative;
      aspect-ratio: 4 / 3;
      background: var(--surface-2, #1c2028);
      overflow: hidden;
    }
    .media img,
    .photo-fallback {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .photo-fallback {
      display: none;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 8px;
      color: #888;
      background: linear-gradient(135deg, #1a1a1a, #121212);
    }
    .photo-fallback.show {
      display: flex;
      position: absolute;
      inset: 0;
    }
    .paw-icon {
      width: 48px;
      height: 48px;
      opacity: 0.4;
      color: var(--violet, var(--neon-purple));
    }
    .card-heart {
      position: absolute;
      top: 12px;
      right: 12px;
      z-index: 2;
    }
    .meta {
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .title-row {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 10px;
    }
    .title-row h3 {
      margin: 0;
      color: var(--text, #f4f4f0);
      font-family: var(--font-display, inherit);
      font-size: 1.2rem;
      letter-spacing: -0.02em;
      line-height: 1.2;
    }
    .distance {
      flex-shrink: 0;
      font-size: 0.78rem;
      font-weight: 700;
      color: var(--text-soft, #c8cad0);
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid var(--hairline, rgba(255, 255, 255, 0.08));
      border-radius: 999px;
      padding: 4px 10px;
    }
    .breed {
      margin: 0;
      color: var(--text-soft, #c8cad0);
      font-size: 0.95rem;
    }
    .pills {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .pill {
      font-size: 0.76rem;
      font-weight: 700;
      color: var(--text-soft, #c8cad0);
      background: rgba(155, 92, 255, 0.1);
      border: 1px solid rgba(155, 92, 255, 0.22);
      border-radius: 999px;
      padding: 4px 10px;
    }
    .location {
      margin: 0;
      color: var(--text-muted, #a8abb4);
      font-size: 0.88rem;
    }
    .view-cue {
      margin-top: 4px;
      color: var(--lime, var(--neon-green));
      font-size: 0.88rem;
      font-weight: 700;
      letter-spacing: 0.02em;
      opacity: 0.9;
      transition: opacity 0.2s ease, transform 0.2s ease;
    }
    .dog-card:hover .view-cue,
    .dog-card:focus-visible .view-cue {
      opacity: 1;
      transform: translateX(2px);
    }
    .view-cue::after {
      content: ' →';
    }
  `,
})
export class DogCardComponent {
  @Input({ required: true }) dog!: Dog;

  private readonly cache = inject(DogCacheService);

  photoFailed = false;

  get photo(): string | null {
    return this.dog.photos?.[0] ?? null;
  }

  get breedLabel(): string {
    const primary = this.dog.breed?.trim();
    const secondary = this.dog.breedSecondary?.trim();
    if (primary && secondary) {
      return `${primary} / ${secondary}`;
    }
    if (primary) {
      return primary;
    }
    if (secondary) {
      return secondary;
    }
    return this.dog.isMixedBreed ? 'Mixed breed' : 'Breed unknown';
  }

  get pills(): string[] {
    return [this.dog.age, this.dog.sex, this.dog.size].filter(
      (value): value is string => !!value?.trim(),
    );
  }

  get distanceLabel(): string | null {
    const miles = this.dog.distanceMiles;
    if (miles == null || Number.isNaN(miles)) {
      return null;
    }
    const rounded = miles < 10 ? miles.toFixed(1) : String(Math.round(miles));
    return `${rounded} mi`;
  }

  get locationLabel(): string | null {
    const city = this.dog.city?.trim();
    const state = this.dog.state?.trim();
    if (city && state) {
      return `${city}, ${state}`;
    }
    return city || state || null;
  }

  onOpen(): void {
    this.cache.remember(this.dog);
  }

  onPhotoError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.style.display = 'none';
    this.photoFailed = true;
  }
}
