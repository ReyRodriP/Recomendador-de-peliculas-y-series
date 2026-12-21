import type { MediaType, TmdbTitle } from "../services/tmdb.service.js";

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
