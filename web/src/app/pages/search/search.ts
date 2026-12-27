import { Component, OnDestroy, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { Dog, DogSearchResult } from '../../core/dog';
import { DogService } from '../../core/dog.service';
import { MockDataBannerComponent } from '../../shared/mock-data-banner';

/** Show cold-start message if the search request takes longer than this. */
const COLD_START_THRESHOLD_MS = 2500;

@Component({
  selector: 'app-search',
  imports: [FormsModule, RouterLink, MockDataBannerComponent],
  templateUrl: './search.html',
  styleUrl: './search.css',
})
export class SearchComponent implements OnDestroy {
  private readonly dogs = inject(DogService);
  private coldStartTimer: ReturnType<typeof setTimeout> | null = null;
  private searchSub: Subscription | null = null;

  postalCode = '';
  distance: number | null = 25;
  breed = '';
  age = '';
  size = '';
  sex = '';

  readonly submittedWithoutZip = signal(false);
  readonly loading = signal(false);
  readonly wakingUp = signal(false);
  readonly error = signal<string | null>(null);
  readonly result = signal<DogSearchResult | null>(null);

  readonly isMockData = computed(() => {
    const r = this.result();
    return r?.items?.some((dog) => dog.provider === 'Mock') ?? false;
  });

  constructor() {
    // Best-effort warmup so Render's free tier is less likely to cold-start on first search.
    this.dogs.warmup().subscribe();
  }

  ngOnDestroy(): void {
    this.clearColdStartTimer();
    this.searchSub?.unsubscribe();
  }

  submit(): void {
    const zip = this.postalCode.trim();
    if (!zip) {
      this.submittedWithoutZip.set(true);
      this.result.set(null);
      this.error.set(null);
      return;
    }

    this.submittedWithoutZip.set(false);
    this.loading.set(true);
    this.wakingUp.set(false);
    this.error.set(null);
    this.clearColdStartTimer();
    this.searchSub?.unsubscribe();

    this.coldStartTimer = setTimeout(() => {
      if (this.loading()) {
        this.wakingUp.set(true);
      }
    }, COLD_START_THRESHOLD_MS);

    this.searchSub = this.dogs
      .search({
        postalCode: zip,
        distance: this.distance,
        breed: this.breed.trim() || null,
        age: this.age || null,
        size: this.size || null,
        sex: this.sex || null,
      })
      .subscribe({
        next: (result) => {
          this.result.set(result);
          this.finishLoading();
        },
        error: (err) => {
          this.result.set(null);
          this.finishLoading();
          this.error.set(
            err?.error?.error ??
              'Could not search dogs. Make sure the API is running and the zip is valid.',
          );
        },
      });
  }

  photo(dog: Dog): string | null {
    return dog.photos?.[0] ?? null;
  }

  onPhotoError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.style.display = 'none';
    img.parentElement?.querySelector('.photo-fallback')?.classList.add('show');
  }

  private finishLoading(): void {
    this.loading.set(false);
    this.wakingUp.set(false);
    this.clearColdStartTimer();
  }

  private clearColdStartTimer(): void {
    if (this.coldStartTimer !== null) {
      clearTimeout(this.coldStartTimer);
      this.coldStartTimer = null;
    }
  }
}
