import type {
  MediaType,
  TmdbTitle,
  TmdbTitleDetails,
  TmdbWatchProvider,
  TmdbWatchProviders,
} from "../services/tmdb.service.js";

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
  genres: { id: number; name: string }[];
  runtime: number | null;
  seasonCount: number | null;
  status: string | null;
  releaseDate: string | null;
  originalLanguage: string | null;
}

export interface WatchProviderSummary {
  id: number;
  name: string;
  logoUrl: string | null;
}

export interface ProviderAvailability {
  region: string;
  link: string | null;
  flatrate: WatchProviderSummary[];
  rent: WatchProviderSummary[];
  buy: WatchProviderSummary[];
  free: WatchProviderSummary[];
  ads: WatchProviderSummary[];
}

export function imageUrl(
  baseUrl: string,
  path: string | null,
  size = "w500"
): string | null {
  if (!path) return null;
  return `${baseUrl.replace(/\/$/, "")}/${size}${path}`;
}

export function normalizeTitle(
  item: TmdbTitle,
  mediaType: MediaType,
  imageBaseUrl: string
): TitleSummary {
  const rawDate =
    mediaType === "movie" ? item.release_date : item.first_air_date;

  return {
    id: item.id,
    mediaType,
    title: item.title ?? item.name ?? "Sin título",
    year: rawDate ? Number(rawDate.slice(0, 4)) : null,
    overview: item.overview ?? "",
    posterUrl: imageUrl(imageBaseUrl, item.poster_path, "w500"),
    backdropUrl: imageUrl(imageBaseUrl, item.backdrop_path, "w780"),
    rating: Number(item.vote_average ?? 0),
    genreIds: item.genre_ids ?? [],
  };
}

export function normalizeTitles(
  items: TmdbTitle[],
  mediaType: MediaType,
  imageBaseUrl: string
): TitleSummary[] {
  return items
    .filter((item) => !item.adult)
    .map((item) => normalizeTitle(item, mediaType, imageBaseUrl));
}

export function normalizeTitleDetails(
  item: TmdbTitleDetails,
  mediaType: MediaType,
  imageBaseUrl: string,
): TitleDetails {
  const summary = normalizeTitle(
    {
      id: item.id,
      title: item.title,
      name: item.name,
      overview: item.overview ?? "",
      poster_path: item.poster_path,
      backdrop_path: item.backdrop_path,
      vote_average: item.vote_average,
      genre_ids: item.genres.map((genre) => genre.id),
      release_date: item.release_date,
      first_air_date: item.first_air_date,
      adult: item.adult,
      original_language: item.original_language,
    },
    mediaType,
    imageBaseUrl,
  );

  return {
    ...summary,
    originalTitle: item.original_title ?? item.original_name ?? null,
    tagline: item.tagline || null,
    genres: item.genres,
    runtime: item.runtime ?? item.episode_run_time?.[0] ?? null,
    seasonCount: item.number_of_seasons ?? null,
    status: item.status ?? null,
    releaseDate:
      (mediaType === "movie" ? item.release_date : item.first_air_date) ?? null,
    originalLanguage: item.original_language ?? null,
  };
}

export function normalizeWatchProviders(
  response: TmdbWatchProviders["results"][string] | undefined,
  region: string,
  imageBaseUrl: string,
): ProviderAvailability {
  const mapProviders = (providers: TmdbWatchProvider[] | undefined): WatchProviderSummary[] =>
    (providers ?? []).map((provider) => ({
      id: provider.provider_id,
      name: provider.provider_name,
      logoUrl: imageUrl(imageBaseUrl, provider.logo_path, "original"),
    }));

  return {
    region,
    link: response?.link ?? null,
    flatrate: mapProviders(response?.flatrate),
    rent: mapProviders(response?.rent),
    buy: mapProviders(response?.buy),
    free: mapProviders(response?.free),
    ads: mapProviders(response?.ads),
  };
}
