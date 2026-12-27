import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { catchError, finalize, of, Subscription, timer } from 'rxjs';
import { Dog } from '../../core/dog';
import { DogService } from '../../core/dog.service';
import { DogCardComponent } from '../../shared/dog-card';

const ZIP_REGEX = /^\d{5}$/;
const FEATURED_ZIP = '33701';
const FEATURED_LIMIT = 6;
const COLD_START_THRESHOLD_MS = 3000;

@Component({
  selector: 'app-home',
  imports: [FormsModule, RouterLink, DogCardComponent],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class HomeComponent implements OnInit {
  private readonly dogs = inject(DogService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  private featuredSub: Subscription | null = null;
  private warmingSub: Subscription | null = null;

  postalCode = FEATURED_ZIP;
  distance: number | null = 25;
  size = '';
  zipInvalid = signal(false);

  readonly featuredLoading = signal(true);
  readonly featuredWarming = signal(false);
  readonly featuredError = signal<string | null>(null);
  readonly featuredDogs = signal<Dog[]>([]);
  readonly featuredTotal = signal(0);

  readonly distances = [10, 25, 50] as const;
  readonly sizes = ['Small', 'Medium', 'Large'] as const;

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.featuredSub?.unsubscribe();
      this.warmingSub?.unsubscribe();
    });
  }

  ngOnInit(): void {
    this.loadFeatured();
  }

  onZipInput(): void {
    const trimmed = this.postalCode.trim();
    this.zipInvalid.set(!!trimmed && !ZIP_REGEX.test(trimmed));
  }

  setDistance(miles: number): void {
    this.distance = miles;
  }

  setSize(value: string): void {
    this.size = this.size === value ? '' : value;
  }

  submitHeroSearch(): void {
    const zip = this.postalCode.trim() || FEATURED_ZIP;
    if (!ZIP_REGEX.test(zip)) {
      this.zipInvalid.set(true);
      return;
    }

    this.zipInvalid.set(false);
    void this.router.navigate(['/search'], {
      queryParams: {
        zip,
        distance: this.distance || null,
        size: this.size || null,
      },
    });
  }

  retryFeatured(): void {
    this.loadFeatured();
  }

  private loadFeatured(): void {
    this.featuredSub?.unsubscribe();
    this.warmingSub?.unsubscribe();

    this.featuredLoading.set(true);
    this.featuredError.set(null);
    this.featuredWarming.set(false);

    this.warmingSub = timer(COLD_START_THRESHOLD_MS).subscribe(() => {
      if (this.featuredLoading()) {
        this.featuredWarming.set(true);
      }
    });

    this.featuredSub = this.dogs
      .search({
        postalCode: FEATURED_ZIP,
        distance: 25,
        page: 1,
        limit: FEATURED_LIMIT,
      })
      .pipe(
        catchError(() => {
          this.featuredError.set(
            'Live dog previews are waking up. You can still search by ZIP above.',
          );
          return of(null);
        }),
        finalize(() => {
          this.featuredLoading.set(false);
          this.featuredWarming.set(false);
          this.warmingSub?.unsubscribe();
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((result) => {
        if (!result) {
          this.featuredDogs.set([]);
          this.featuredTotal.set(0);
          return;
        }
        this.featuredDogs.set(result.items ?? []);
        this.featuredTotal.set(result.total ?? result.items?.length ?? 0);
      });
  }
}
