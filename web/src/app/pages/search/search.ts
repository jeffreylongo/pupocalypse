import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Dog, DogSearchResult } from '../../core/dog';
import { DogService } from '../../core/dog.service';
import { MockDataBannerComponent } from '../../shared/mock-data-banner';

@Component({
  selector: 'app-search',
  imports: [FormsModule, RouterLink, MockDataBannerComponent],
  templateUrl: './search.html',
  styleUrl: './search.css',
})
export class SearchComponent {
  private readonly dogs = inject(DogService);

  postalCode = '';
  distance: number | null = 25;
  breed = '';
  age = '';
  size = '';
  sex = '';

  readonly submittedWithoutZip = signal(false);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly result = signal<DogSearchResult | null>(null);

  readonly isMockData = computed(() => {
    const r = this.result();
    return r?.items?.some((dog) => dog.provider === 'Mock') ?? false;
  });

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
    this.error.set(null);

    this.dogs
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
          this.loading.set(false);
        },
        error: (err) => {
          this.loading.set(false);
          this.result.set(null);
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
}
