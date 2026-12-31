import assert from "node:assert/strict";
import test from "node:test";
import type { TmdbTitleDetails, TmdbWatchProviders } from "../services/tmdb.service.js";
import { normalizeTitleDetails, normalizeWatchProviders } from "./normalize.js";

const imageBaseUrl = "https://image.tmdb.org/t/p/";

test("normalizes movie details and image URLs", () => {
  const details: TmdbTitleDetails = {
    id: 12,
    title: "Película",
    original_title: "Film",
    overview: "Descripción",
    poster_path: "/poster.jpg",
    backdrop_path: "/backdrop.jpg",
    vote_average: 8.4,
    genres: [{ id: 28, name: "Acción" }],
    release_date: "2024-06-01",
    runtime: 125,
    status: "Released",
    original_language: "en",
  };

  const normalized = normalizeTitleDetails(details, "movie", imageBaseUrl);

  assert.equal(normalized.title, "Película");
  assert.equal(normalized.year, 2024);
  assert.equal(normalized.runtime, 125);
  assert.equal(normalized.originalTitle, "Film");
  assert.equal(normalized.posterUrl, `${imageBaseUrl}w500/poster.jpg`);
  assert.deepEqual(normalized.genres, [{ id: 28, name: "Acción" }]);
});

test("uses the requested provider region and normalizes provider groups", () => {
  const watchProviders: TmdbWatchProviders["results"][string] = {
    link: "https://example.com/where-to-watch",
    flatrate: [
      {
        display_priority: 1,
        logo_path: "/provider.png",
        provider_id: 8,
        provider_name: "Netflix",
      },
    ],
  };

  const normalized = normalizeWatchProviders(
    watchProviders,
    "DO",
    imageBaseUrl,
  );

  assert.equal(normalized.region, "DO");
  assert.equal(normalized.link, watchProviders.link);
  assert.equal(normalized.flatrate[0]?.name, "Netflix");
  assert.equal(normalized.flatrate[0]?.logoUrl, `${imageBaseUrl}original/provider.png`);
  assert.deepEqual(normalized.rent, []);
  assert.deepEqual(normalizeWatchProviders(undefined, "DO", imageBaseUrl).buy, []);
});
