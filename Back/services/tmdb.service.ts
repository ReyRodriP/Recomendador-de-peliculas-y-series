import { env } from "../config/env.js";
import { tmdbClient } from "./tmdb.client.js";

export type MediaType = "movie" | "tv";

export interface TmdbGenre {
  id: number;
  name: string;
}

export interface TmdbTitle {
  id: number;
  title?: string;
  name?: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  genre_ids: number[];
  release_date?: string;
  first_air_date?: string;
  adult?: boolean;
  original_language?: string;
  popularity?: number;
  vote_count?: number;
}

export interface TmdbTitleDetails {
  id: number;
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  overview?: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  genres: TmdbGenre[];
  release_date?: string;
  first_air_date?: string;
  original_language?: string;
  tagline?: string;
  runtime?: number | null;
  episode_run_time?: number[];
  number_of_seasons?: number;
  status?: string;
  adult?: boolean;
}

export interface TmdbPaginated<T> {
  page: number;
  results: T[];
  total_results: number;
  total_pages: number;
}

export interface TmdbConfiguration {
  images: {
    base_url: string;
    secure_base_url: string;
    backdrop_sizes: string[];
    poster_sizes: string[];
  };
}

export interface TmdbWatchProvider {
  display_priority: number;
  logo_path: string | null;
  provider_id: number;
  provider_name: string;
}

export interface TmdbWatchProviders {
  results: Record<
    string,
    {
      link?: string;
      flatrate?: TmdbWatchProvider[];
      rent?: TmdbWatchProvider[];
      buy?: TmdbWatchProvider[];
      free?: TmdbWatchProvider[];
      ads?: TmdbWatchProvider[];
    }
  >;
}

export interface DiscoverParams {
  genres?: string;
  page?: number;
  region?: string;
  sortBy?: string;
  year?: number;
}

export const tmdbService = {
  getConfiguration() {
    return tmdbClient.get<TmdbConfiguration>("/configuration");
  },

  getGenres(type: MediaType, language = env.defaultLanguage) {
    const path = type === "movie" ? "/genre/movie/list" : "/genre/tv/list";
    return tmdbClient.get<{ genres: TmdbGenre[] }>(path, { language });
  },

  getTitleDetails(type: MediaType, id: number) {
    const path = type === "movie" ? `/movie/${id}` : `/tv/${id}`;
    return tmdbClient.get<TmdbTitleDetails>(path);
  },

  discover(type: MediaType, params: DiscoverParams = {}) {
    const path = type === "movie" ? "/discover/movie" : "/discover/tv";
    const watchRegion = params.region ?? env.defaultRegion;

    const query: Record<string, string | number | boolean> = {
      include_adult: false,
      watch_region: watchRegion,
      page: params.page ?? 1,
      sort_by: params.sortBy ?? "popularity.desc",
    };

    if (type === "movie") {
      query.region = watchRegion;
      if (params.year) query.primary_release_year = params.year;
    } else {
      if (params.year) query.first_air_date_year = params.year;
    }

    if (params.genres) query.with_genres = params.genres;

    return tmdbClient.get<TmdbPaginated<TmdbTitle>>(path, query);
  },

  getWatchProviders(type: MediaType, id: number) {
    const path =
      type === "movie"
        ? `/movie/${id}/watch/providers`
        : `/tv/${id}/watch/providers`;
    return tmdbClient.get<TmdbWatchProviders>(path);
  },
};
