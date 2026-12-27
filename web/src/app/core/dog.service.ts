import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, of } from 'rxjs';
import { environment } from '../../environments/environment';
import { Dog, DogSearchQuery, DogSearchResult } from './dog';

@Injectable({ providedIn: 'root' })
export class DogService {
  private readonly http = inject(HttpClient);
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
    return this.http.get<DogSearchResult>(`${this.baseUrl}/dogs`, { params });
  }

  getById(id: string): Observable<Dog> {
    return this.http.get<Dog>(`${this.baseUrl}/dogs/${encodeURIComponent(id)}`);
  }
}
