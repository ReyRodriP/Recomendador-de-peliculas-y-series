import "dotenv/config";

function optional(name: string): string | undefined {
  const value = process.env[name];
  return value && value.trim() !== "" ? value.trim() : undefined;
}

const apiKey = optional("TMDB_API_KEY");
const accessToken = optional("TMDB_ACCESS_TOKEN");

if (!apiKey && !accessToken) {
  throw new Error(
    "Configura TMDB_API_KEY (v3) o TMDB_ACCESS_TOKEN (v4) en .env"
  );
}

export const env = {
  port: Number(process.env.PORT ?? 3000),
  tmdbBaseUrl: process.env.TMDB_BASE_URL ?? "https://api.themoviedb.org/3",
  tmdbApiKey: apiKey,
  tmdbAccessToken: accessToken,
  defaultRegion: process.env.TMDB_DEFAULT_REGION ?? "DO",
  defaultLanguage: process.env.TMDB_DEFAULT_LANGUAGE ?? "es-ES",
  corsOrigin: process.env.CORS_ORIGIN ?? "http://localhost:4200",
};
