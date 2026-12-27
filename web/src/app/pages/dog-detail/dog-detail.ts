import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Dog } from '../../core/dog';
import { DogCacheService } from '../../core/dog-cache.service';
import { DogService } from '../../core/dog.service';
import { MockDataBannerComponent } from '../../shared/mock-data-banner';
import { HeartToggleComponent } from '../../shared/heart-toggle';
import { PhotoGalleryComponent } from '../../shared/photo-gallery';
import { ShareButtonComponent } from '../../shared/share-button';
import { AdoptionInfoComponent } from '../../shared/adoption-info';
import { toParagraphs } from '../../shared/html-text';

@Component({
  selector: 'app-dog-detail',
  imports: [
    RouterLink,
    MockDataBannerComponent,
    HeartToggleComponent,
    PhotoGalleryComponent,
    ShareButtonComponent,
    AdoptionInfoComponent,
  ],
  templateUrl: './dog-detail.html',
  styleUrl: './dog-detail.css',
})
export class DogDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly dogs = inject(DogService);
  private readonly cache = inject(DogCacheService);

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly dog = signal<Dog | null>(null);

  readonly isMockData = computed(() => this.dog()?.provider === 'Mock');

  readonly bioParagraphs = computed(() => toParagraphs(this.dog()?.description));

  readonly breedLabel = computed(() => {
    const dog = this.dog();
    if (!dog) return 'Breed unknown';
    const primary = dog.breed?.trim();
    const secondary = dog.breedSecondary?.trim();
    if (primary && secondary) return `${primary} / ${secondary}`;
    if (primary) return primary;
    if (secondary) return secondary;
    return dog.isMixedBreed ? 'Mixed breed' : 'Breed unknown';
  });

  readonly facts = computed(() => {
    const dog = this.dog();
    if (!dog) return [] as Array<{ label: string; value: string }>;

    const items: Array<{ label: string; value: string }> = [
      { label: 'Breed', value: this.breedLabel() },
    ];

    if (dog.age) items.push({ label: 'Age', value: dog.age });
    if (dog.sex) items.push({ label: 'Sex', value: dog.sex });
    if (dog.size) items.push({ label: 'Size', value: dog.size });
    if (dog.color) items.push({ label: 'Color', value: dog.color });
    if (dog.status) items.push({ label: 'Status', value: dog.status });

    if (dog.distanceMiles != null && !Number.isNaN(dog.distanceMiles)) {
      const miles =
        dog.distanceMiles < 10
          ? dog.distanceMiles.toFixed(1)
          : String(Math.round(dog.distanceMiles));
      items.push({ label: 'Distance', value: `${miles} miles away` });
    }

    const place = [dog.city, dog.state].filter(Boolean).join(', ');
    if (place || dog.postalCode) {
      items.push({
        label: 'Location',
        value: [place, dog.postalCode].filter(Boolean).join(' '),
      });
    }

    return items;
  });

  readonly adoptUrl = computed(() => {
    const dog = this.dog();
    return dog?.adoptionUrl || dog?.sourceUrl || null;
  });

  constructor() {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    if (!id) {
      this.loading.set(false);
      this.error.set('Missing dog id.');
      return;
    }

    const navDog = this.router.getCurrentNavigation()?.extras?.state?.['dog'] as
      | Dog
      | undefined;
    const stateDog = (history.state?.['dog'] as Dog | undefined) ?? navDog;

    if (stateDog?.id === id) {
      this.cache.remember(stateDog);
      this.dog.set(stateDog);
      this.loading.set(false);
      return;
    }

    this.dogs.getById(id).subscribe({
      next: (dog) => {
        this.dog.set(dog);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error.set(
          'That dog could not be found. Try returning to search and opening it again.',
        );
      },
    });
  }
}
