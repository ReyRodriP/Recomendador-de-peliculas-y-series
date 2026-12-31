export type MediaType = 'movie' | 'tv';
export type DiscoverSort =
  | 'popularity.desc'
  | 'popularity.asc'
  | 'vote_average.desc'
  | 'vote_average.asc'
  | 'release_date.desc'
  | 'first_air_date.desc';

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

export interface TitleDetails extends TitleSummary {
  originalTitle: string | null;
  tagline: string | null;
  genres: Genre[];
  runtime: number | null;
  seasonCount: number | null;
  status: string | null;
  releaseDate: string | null;
  originalLanguage: string | null;
}

export interface WatchProvider {
  id: number;
  name: string;
  logoUrl: string | null;
}

export interface ProviderAvailability {
  region: string;
  link: string | null;
  flatrate: WatchProvider[];
  rent: WatchProvider[];
  buy: WatchProvider[];
  free: WatchProvider[];
  ads: WatchProvider[];
}

export interface TitleDetailsResponse {
  title: TitleDetails;
  providers: ProviderAvailability;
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
  sort?: DiscoverSort;
}