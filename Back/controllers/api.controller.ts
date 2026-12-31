import type { Request, Response } from "express";
import { env } from "../config/env.js";
import { tmdbService, type MediaType } from "../services/tmdb.service.js";
import { HttpError } from "../utils/http-error.js";
import {
  normalizeTitleDetails,
  normalizeTitles,
  normalizeWatchProviders,
} from "../utils/normalize.js";

function parseMediaType(value: unknown): MediaType {
  if (value === "movie" || value === "tv") return value;
  throw new HttpError(400, "El parámetro 'type' debe ser 'movie' o 'tv'");
}

function parseGenres(value: unknown): string | undefined {
  if (value === undefined || value === "") return undefined;
  const raw = Array.isArray(value) ? value.join(",") : String(value);
  const genres = raw.split(",").map((g) => g.trim()).filter(Boolean);
  if (genres.length === 0) return undefined;
  if (!genres.every((g) => /^\d+$/.test(g))) {
    throw new HttpError(
      400,
      "El parámetro 'genres' debe contener solo números separados por coma"
    );
  }
  return genres.join(",");
}

function parsePage(value: unknown): number {
  if (value === undefined || value === "") return 1;
  const page = Number(value);
  if (!Number.isInteger(page) || page < 1 || page > 500) {
    throw new HttpError(400, "El parámetro 'page' debe ser un entero entre 1 y 500");
  }
  return page;
}

function parseTitleId(value: unknown): number {
  if (typeof value !== "string" || !/^\d+$/.test(value)) {
    throw new HttpError(400, "El identificador del título debe ser un entero positivo");
  }
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id < 1) {
    throw new HttpError(400, "El identificador del título debe ser un entero positivo");
  }
  return id;
}

function parseRegion(value: unknown): string {
  const region = value === undefined || value === "" ? env.defaultRegion : String(value);
  if (!/^[A-Za-z]{2}$/.test(region)) {
    throw new HttpError(400, "El parámetro 'region' debe ser un código de país de 2 letras");
  }
  return region.toUpperCase();
}

function parseYear(value: unknown): number | undefined {
  if (value === undefined || value === "") return undefined;
  const year = Number(value);
  const currentYear = new Date().getFullYear();
  if (!Number.isInteger(year) || year < 1900 || year > currentYear + 2) {
    throw new HttpError(400, "El parámetro 'year' no es válido");
  }
  return year;
}

function parseSortBy(value: unknown): string {
  if (value === undefined || value === "") return "popularity.desc";
  const allowed = new Set([
    "popularity.desc",
    "popularity.asc",
    "vote_average.desc",
    "vote_average.asc",
    "release_date.desc",
    "first_air_date.desc",
  ]);
  if (!allowed.has(String(value))) {
    throw new HttpError(400, "El parámetro 'sort' no es válido");
  }
  return String(value);
}

const allowedSortForType = (type: MediaType, sort: string): string => {
  if (type === "movie" && sort === "first_air_date.desc") return "popularity.desc";
  if (type === "tv" && sort === "release_date.desc") return "first_air_date.desc";
  return sort;
};

export function health(_req: Request, res: Response) {
  res.json({ status: "ok" });
}

export async function getConfig(_req: Request, res: Response) {
  const config = await tmdbService.getConfiguration();
  res.json({
    imageBaseUrl: config.images.secure_base_url,
    posterSizes: config.images.poster_sizes,
    backdropSizes: config.images.backdrop_sizes,
    defaultRegion: env.defaultRegion,
    defaultLanguage: env.defaultLanguage,
  });
}

export async function getGenres(req: Request, res: Response) {
  const type = parseMediaType(req.query.type);
  const data = await tmdbService.getGenres(type);
  res.json({
    type,
    genres: data.genres.map((genre) => ({
      id: genre.id,
      name: genre.name,
    })),
  });
}

export async function getTitleDetails(req: Request, res: Response) {
  const type = parseMediaType(req.params.type);
  const id = parseTitleId(req.params.id);
  const region = parseRegion(req.query.region);
  const [details, providerResponse, config] = await Promise.all([
    tmdbService.getTitleDetails(type, id),
    tmdbService.getWatchProviders(type, id),
    tmdbService.getConfiguration(),
  ]);

  res.json({
    title: normalizeTitleDetails(
      details,
      type,
      config.images.secure_base_url,
    ),
    providers: normalizeWatchProviders(
      providerResponse.results[region],
      region,
      config.images.secure_base_url,
    ),
  });
}

export async function discover(req: Request, res: Response) {
  const type = parseMediaType(req.query.type);
  const genres = parseGenres(req.query.genres);
  const page = parsePage(req.query.page);
  const region = parseRegion(req.query.region);
  const year = parseYear(req.query.year);
  const sortBy = allowedSortForType(type, parseSortBy(req.query.sort));

  const data = await tmdbService.discover(type, {
    genres,
    page,
    region,
    sortBy,
    year,
  });

  res.json({
    page: data.page,
    results: normalizeTitles(
      data.results,
      type,
      (await tmdbService.getConfiguration()).images.secure_base_url
    ),
    totalResults: data.total_results,
    totalPages: data.total_pages,
  });
}

