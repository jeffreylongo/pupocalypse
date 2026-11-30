import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Dog, DogSearchResult } from '../../core/dog';
import { DogService } from '../../core/dog.service';

@Component({
  selector: 'app-search',
  imports: [FormsModule, RouterLink],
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

  submittedWithoutZip = false;
  loading = false;
  error: string | null = null;
  result: DogSearchResult | null = null;

  submit(): void {
    const zip = this.postalCode.trim();
    if (!zip) {
      this.submittedWithoutZip = true;
      this.result = null;
      this.error = null;
      return;
    }

    this.submittedWithoutZip = false;
    this.loading = true;
    this.error = null;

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
          this.result = result;
          this.loading = false;
        },
        error: (err) => {
          this.loading = false;
          this.result = null;
          this.error =
            err?.error?.error ??
            'Could not search dogs. Make sure the API is running and the zip is valid.';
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
