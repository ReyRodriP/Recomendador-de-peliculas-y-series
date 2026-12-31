import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map } from 'rxjs';
import type { Observable } from 'rxjs';
import { environments } from '../../environments/environments';
import type {
  DiscoverFilters,
  DiscoverResponse,
  Genre,
  MediaType,
} from '../models/movie.model';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environments.apiUrl;

  getGenres(type: MediaType): Observable<Genre[]> {
    const params = new HttpParams().set('type', type);
    return this.http
      .get<{ genres: Genre[] }>(`${this.apiUrl}/genres`, { params })
      .pipe(map(({ genres }) => genres));
  }

  discover(filters: DiscoverFilters): Observable<DiscoverResponse> {
    let params = new HttpParams()
      .set('type', filters.type)
      .set('page', filters.page ?? 1);

    if (filters.region) {
      params = params.set('region', filters.region);
    }
    if (filters.genres?.length) {
      params = params.set('genres', filters.genres.join(','));
    }
    if (filters.year !== undefined) {
      params = params.set('year', filters.year);
    }
    if (filters.sort) {
      params = params.set('sort', filters.sort);
    }

    return this.http.get<DiscoverResponse>(`${this.apiUrl}/discover`, { params });
  }
}
