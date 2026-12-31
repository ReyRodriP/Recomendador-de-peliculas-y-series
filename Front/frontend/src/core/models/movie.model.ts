export type MediaType = 'movie' | 'tv';

export interface Genre {
  id: number;
  name: string;
}

export interface TitleSummary {
  id: number;
  mediaType: MediaType;
  title: string;
  year: number | null;
  overview: string;
  posterUrl: string | null;
  backdropUrl: string | null;
  rating: number;
  genreIds: number[];
}

export interface DiscoverResponse {
  page: number;
  results: TitleSummary[];
  totalResults: number;
  totalPages: number;
}

export interface DiscoverFilters {
  type: MediaType;
  genres?: number[];
  year?: number;
  page?: number;
  region?: string;
  sort?: string;
}