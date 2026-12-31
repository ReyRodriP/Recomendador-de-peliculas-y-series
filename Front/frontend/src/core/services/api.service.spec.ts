import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { environments } from '../../environments/environments';
import { ApiService } from './api.service';

describe('ApiService', () => {
  let api: ApiService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(ApiService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it('requests genres for the selected media type', () => {
    let genreNames: string[] = [];
    api.getGenres('tv').subscribe((genres) => {
      genreNames = genres.map((genre) => genre.name);
    });

    const request = httpTesting.expectOne(
      (candidate) =>
        candidate.url === `${environments.apiUrl}/genres` &&
        candidate.params.get('type') === 'tv',
    );
    expect(request.request.method).toBe('GET');
    request.flush({ type: 'tv', genres: [{ id: 10759, name: 'Acción y aventura' }] });
    expect(genreNames).toEqual(['Acción y aventura']);
  });

  it('sends only filters supported by discover', () => {
    api
      .discover({
        type: 'movie',
        genres: [28, 878],
        year: 2024,
        page: 2,
        region: 'DO',
      })
      .subscribe();

    const request = httpTesting.expectOne(
      (candidate) =>
        candidate.url === `${environments.apiUrl}/discover` &&
        candidate.params.get('type') === 'movie' &&
        candidate.params.get('page') === '2' &&
        candidate.params.get('region') === 'DO' &&
        candidate.params.get('genres') === '28,878' &&
        candidate.params.get('year') === '2024',
    );
    expect(request.request.method).toBe('GET');
    expect(request.request.params.get('platform')).toBeNull();
    expect(request.request.params.get('rating')).toBeNull();
    request.flush({ page: 2, results: [], totalResults: 0, totalPages: 0 });
  });

  it('requests title details and availability for the selected region', () => {
    api.getTitleDetails('tv', 123, 'DO').subscribe();

    const request = httpTesting.expectOne(
      (candidate) =>
        candidate.url === `${environments.apiUrl}/titles/tv/123` &&
        candidate.params.get('region') === 'DO',
    );
    expect(request.request.method).toBe('GET');
    request.flush({
      title: { id: 123, mediaType: 'tv', title: 'Serie', genres: [] },
      providers: {
        region: 'DO',
        link: null,
        flatrate: [],
        rent: [],
        buy: [],
        free: [],
        ads: [],
      },
    });
  });
});
