import { env } from "../config/env.js";
import { HttpError } from "../utils/http-error.js";

type QueryValue = string | number | boolean | undefined | null;
type QueryParams = Record<string, QueryValue>;

export class TmdbClient {
  private readonly baseUrl = env.tmdbBaseUrl;

  async get<T>(path: string, params: QueryParams = {}): Promise<T> {
    const url = new URL(`${this.baseUrl}${path}`);

    if (!params.language) params.language = env.defaultLanguage;

    if (env.tmdbAccessToken) {
      url.searchParams.delete("api_key");
    } else if (env.tmdbApiKey) {
      url.searchParams.set("api_key", env.tmdbApiKey);
    }

    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    }

    const headers: Record<string, string> = {
      Accept: "application/json",
    };

    if (env.tmdbAccessToken) {
      headers.Authorization = `Bearer ${env.tmdbAccessToken}`;
    }

    const response = await fetch(url, {
      method: "GET",
      headers,
    });

    if (!response.ok) {
      const body = await response.text();
      if (response.status === 404) {
        throw new HttpError(404, "No se encontró el título solicitado");
      }
      throw new Error(
        `TMDB ${response.status} ${response.statusText} - ${path}: ${body}`
      );
    }

    return (await response.json()) as T;
  }
}

export const tmdbClient = new TmdbClient();
