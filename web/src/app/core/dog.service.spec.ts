import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { DogService } from './dog.service';
import { environment } from '../../environments/environment';

describe('DogService', () => {
  let service: DogService;
  let http: HttpTestingController;
  const baseUrl = environment.apiBaseUrl.replace(/\/$/, '');

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), DogService],
    });
    service = TestBed.inject(DogService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('warms up via GET /health', () => {
    let result: { status: string } | null | undefined;
    service.warmup().subscribe((value) => (result = value));

    const req = http.expectOne(`${baseUrl}/health`);
    expect(req.request.method).toBe('GET');
    req.flush({ status: 'ok' });

    expect(result).toEqual({ status: 'ok' });
  });

  it('warmup swallows errors and returns null', () => {
    let result: { status: string } | null | undefined = undefined;
    service.warmup().subscribe((value) => (result = value));

    const req = http.expectOne(`${baseUrl}/health`);
    req.flush('down', { status: 503, statusText: 'Service Unavailable' });

    expect(result).toBeNull();
  });

  it('searches dogs with query params', () => {
    service.search({ postalCode: '33701', distance: 25 }).subscribe();

    const req = http.expectOne(
      (r) => r.url === `${baseUrl}/dogs` && r.params.get('postalCode') === '33701',
    );
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('distance')).toBe('25');
    req.flush({ items: [], total: 0, page: 1, limit: 20 });
  });

  it('getById returns a cached dog without calling the API', () => {
    const dog = {
      id: 'rg:1001',
      provider: 'Mock',
      name: 'Luna',
      photos: [] as string[],
      organizationName: 'Test Rescue',
    };
    service.search({ postalCode: '33701' }).subscribe();
    const searchReq = http.expectOne(
      (r) => r.url === `${baseUrl}/dogs` && r.params.get('postalCode') === '33701',
    );
    searchReq.flush({ items: [dog], total: 1, page: 1, limit: 20 });

    let resultName: string | undefined;
    service.getById('rg:1001').subscribe((value) => (resultName = value.name));
    http.expectNone(`${baseUrl}/dogs/rg%3A1001`);
    expect(resultName).toBe('Luna');
  });
});
