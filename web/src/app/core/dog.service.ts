import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, of, tap, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { Dog, DogSearchQuery, DogSearchResult } from './dog';
import { DogCacheService } from './dog-cache.service';
import { FavoritesService } from './favorites.service';

@Injectable({ providedIn: 'root' })
export class DogService {
  private readonly http = inject(HttpClient);
  private readonly cache = inject(DogCacheService);
  private readonly favorites = inject(FavoritesService);
  private readonly baseUrl = environment.apiBaseUrl.replace(/\/$/, '');

  /** Background ping to wake a cold Render free-tier instance. */
  warmup(): Observable<{ status: string } | null> {
    return this.http
      .get<{ status: string }>(`${this.baseUrl}/health`)
      .pipe(catchError(() => of(null)));
  }

  search(query: DogSearchQuery): Observable<DogSearchResult> {
    let params = new HttpParams().set('postalCode', query.postalCode.trim());
    if (query.distance) {
      params = params.set('distance', String(query.distance));
    }
    if (query.breed) {
      params = params.set('breed', query.breed);
    }
    if (query.age) {
      params = params.set('age', query.age);
    }
    if (query.size) {
      params = params.set('size', query.size);
    }
    if (query.sex) {
      params = params.set('sex', query.sex);
    }
    if (query.page) {
      params = params.set('page', String(query.page));
    }
    if (query.limit) {
      params = params.set('limit', String(query.limit));
    }
    return this.http.get<DogSearchResult>(`${this.baseUrl}/dogs`, { params }).pipe(
      tap((result) => this.cache.rememberMany(result.items ?? [])),
    );
  }

  /**
   * Resolve a dog by id. Live API currently has no reliable `GET /dogs/:id`,
   * so we prefer the client cache (search results / favorites snapshots) and
   * only attempt the network as a best-effort fallback.
   */
  getById(id: string): Observable<Dog> {
    const cached = this.cache.get(id);
    if (cached) {
      return of(cached);
    }

    const fromFavorite = this.favorites.getSnapshot(id);
    if (fromFavorite) {
      this.cache.remember(fromFavorite);
      return of(fromFavorite);
    }

    return this.http.get<Dog>(`${this.baseUrl}/dogs/${encodeURIComponent(id)}`).pipe(
      tap((dog) => this.cache.remember(dog)),
      catchError(() => throwError(() => new Error('Not found'))),
    );
  }
}
