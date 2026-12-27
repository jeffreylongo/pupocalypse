import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  catchError,
  finalize,
  of,
  Subscription,
  tap,
  timer,
} from 'rxjs';
import { Dog, DogSearchResult } from '../../core/dog';
import { DogService } from '../../core/dog.service';
import { MockDataBannerComponent } from '../../shared/mock-data-banner';

const ZIP_REGEX = /^\d{5}$/;
const COLD_START_THRESHOLD_MS = 3000;
const PAGE_SIZE = 20;

@Component({
  selector: 'app-search',
  imports: [FormsModule, RouterLink, MockDataBannerComponent],
  templateUrl: './search.html',
  styleUrl: './search.css',
})
export class SearchComponent implements OnInit {
  private readonly dogs = inject(DogService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  postalCode = '';
  distance: number | null = 25;
  breed = '';
  age = '';
  size = '';
  sex = '';
  page = 1;

  readonly submittedWithoutZip = signal(false);
  readonly zipInvalid = signal(false);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly result = signal<DogSearchResult | null>(null);
  readonly showWarmingUp = signal(false);
  readonly isColdStartError = signal(false);

  readonly totalPages = computed(() => {
    const r = this.result();
    if (!r || r.total === 0) return 0;
    return Math.ceil(r.total / (r.limit || PAGE_SIZE));
  });

  readonly pageNumbers = computed(() => {
    const total = this.totalPages();
    const current = this.page;
    if (total <= 1) return [];

    const pages: (number | 'ellipsis')[] = [];
    const delta = 2;
    const left = Math.max(2, current - delta);
    const right = Math.min(total - 1, current + delta);

    pages.push(1);
    if (left > 2) pages.push('ellipsis');
    for (let i = left; i <= right; i++) pages.push(i);
    if (right < total - 1) pages.push('ellipsis');
    if (total > 1) pages.push(total);

    return pages;
  });

  private searchSubscription: Subscription | null = null;
  private warmingUpTimerSub: Subscription | null = null;

  constructor() {
    // Best-effort warmup so Render's free tier is less likely to cold-start on first search.
    this.dogs.warmup().subscribe();
  }

  ngOnInit(): void {
    const params = this.route.snapshot.queryParams;
    if (params['zip']) this.postalCode = params['zip'];
    if (params['distance']) this.distance = Number(params['distance']) || 25;
    if (params['breed']) this.breed = params['breed'];
    if (params['age']) this.age = params['age'];
    if (params['size']) this.size = params['size'];
    if (params['sex']) this.sex = params['sex'];
    if (params['page']) this.page = Math.max(1, Number(params['page']) || 1);

    if (this.postalCode && this.validateZip(this.postalCode)) {
      this.executeSearch();
    }
  }

  validateZip(zip: string): boolean {
    const trimmed = zip.trim();
    if (!trimmed) return false;
    return ZIP_REGEX.test(trimmed);
  }

  onZipInput(): void {
    this.submittedWithoutZip.set(false);
    const trimmed = this.postalCode.trim();
    if (trimmed && !this.validateZip(trimmed)) {
      this.zipInvalid.set(true);
    } else {
      this.zipInvalid.set(false);
    }
  }

  readonly isMockData = computed(() => {
    const r = this.result();
    return r?.items?.some((dog) => dog.provider === 'Mock') ?? false;
  });

  submit(): void {
    const zip = this.postalCode.trim();
    if (!zip) {
      this.submittedWithoutZip.set(true);
      this.zipInvalid.set(false);
      this.result.set(null);
      this.error.set(null);
      return;
    }

    if (!this.validateZip(zip)) {
      this.zipInvalid.set(true);
      this.submittedWithoutZip.set(false);
      this.result.set(null);
      this.error.set(null);
      return;
    }

    this.page = 1;
    this.executeSearch();
  }

  goToPage(pageNum: number): void {
    if (pageNum < 1 || pageNum > this.totalPages() || pageNum === this.page) {
      return;
    }
    this.page = pageNum;
    this.executeSearch();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  retry(): void {
    this.executeSearch();
  }

  private executeSearch(): void {
    this.searchSubscription?.unsubscribe();
    this.warmingUpTimerSub?.unsubscribe();

    this.submittedWithoutZip.set(false);
    this.zipInvalid.set(false);
    this.loading.set(true);
    this.error.set(null);
    this.showWarmingUp.set(false);
    this.isColdStartError.set(false);

    this.syncUrlParams();

    this.warmingUpTimerSub = timer(COLD_START_THRESHOLD_MS).subscribe(() => {
      if (this.loading()) {
        this.showWarmingUp.set(true);
      }
    });

    this.searchSubscription = this.dogs
      .search({
        postalCode: this.postalCode.trim(),
        distance: this.distance,
        breed: this.breed.trim() || null,
        age: this.age || null,
        size: this.size || null,
        sex: this.sex || null,
        page: this.page,
        limit: PAGE_SIZE,
      })
      .pipe(
        tap((result) => {
          this.result.set(result);
          this.page = result.page || this.page;
        }),
        catchError((err) => {
          const isColdStart = this.detectColdStartError(err);
          this.isColdStartError.set(isColdStart);
          this.result.set(null);
          this.error.set(
            isColdStart
              ? 'The shelter search service is still waking up. Please try again in a few seconds.'
              : err?.error?.error ??
                  'Could not search dogs. Please check your connection and try again.',
          );
          return of(null);
        }),
        finalize(() => {
          this.loading.set(false);
          this.showWarmingUp.set(false);
          this.warmingUpTimerSub?.unsubscribe();
        }),
      )
      .subscribe();
  }

  private detectColdStartError(err: unknown): boolean {
    if (!err || typeof err !== 'object') return false;
    const e = err as Record<string, unknown>;
    if (e['status'] === 0) return true;
    if (e['status'] === 504) return true;
    if (e['status'] === 503) return true;
    if (e['name'] === 'TimeoutError') return true;
    if (
      typeof e['message'] === 'string' &&
      e['message'].toLowerCase().includes('timeout')
    )
      return true;
    return false;
  }

  private syncUrlParams(): void {
    const queryParams: Record<string, string | null> = {
      zip: this.postalCode.trim() || null,
      distance: this.distance ? String(this.distance) : null,
      breed: this.breed.trim() || null,
      age: this.age || null,
      size: this.size || null,
      sex: this.sex || null,
      page: this.page > 1 ? String(this.page) : null,
    };

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams,
      replaceUrl: true,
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
