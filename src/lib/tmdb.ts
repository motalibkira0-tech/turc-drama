import { TMDB_BASE_URL } from "./constants";
import type {
  TmdbDiscoverTvParams,
  TmdbPagedResponse,
  TmdbTvDetails,
  TmdbTvListItem,
  TmdbSeason,
} from "@/types/tmdb";

const TMDB_API_KEY = process.env.TMDB_API_KEY;

class TMDBError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

function getApiKey() {
  if (!TMDB_API_KEY) {
    throw new Error("TMDB_API_KEY is missing. Add it to your .env file.");
  }
  return TMDB_API_KEY;
}

async function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

async function tmdbFetch<T>(path: string, params: Record<string, string | number | boolean | undefined> = {}, retries = 2): Promise<T> {
  const url = new URL(`${TMDB_BASE_URL}${path}`);
  url.searchParams.set("api_key", getApiKey());
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "") url.searchParams.set(k, String(v));
  }

  let lastErr: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url.toString(), {
        headers: { Accept: "application/json" },
        // no-store for sync scripts; page-level caching handled by Next.js revalidate
        cache: "no-store",
      });

      if (res.status === 429) {
        // rate limited
        const retryAfter = Number(res.headers.get("retry-after") || "1");
        await sleep((retryAfter + attempt) * 1000);
        continue;
      }

      if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new TMDBError(`TMDB ${res.status}: ${text.slice(0, 200)}`, res.status);
      }

      return (await res.json()) as T;
    } catch (err) {
      lastErr = err;
      if (attempt < retries) {
        await sleep(500 * (attempt + 1));
        continue;
      }
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error("TMDB request failed");
}

export async function discoverTurkishSeries(params: TmdbDiscoverTvParams = {}) {
  return tmdbFetch<TmdbPagedResponse<TmdbTvListItem>>("/discover/tv", {
    language: params.language || "ar-SA",
    sort_by: params.sort_by || "popularity.desc",
    with_original_language: params.with_original_language ?? "tr",
    // with_origin_country helps narrow to Turkish productions
    with_origin_country: params.with_origin_country ?? "TR",
    include_adult: false,
    include_null_first_air_dates: false,
    page: params.page || 1,
    ...params,
  });
}

export async function getTvDetails(tmdbId: number, language = "ar-SA") {
  return tmdbFetch<TmdbTvDetails>(`/tv/${tmdbId}`, {
    language,
    append_to_response: "videos,credits",
  });
}

export async function getTvDetailsMultiLang(tmdbId: number) {
  const [ar, tr, en] = await Promise.all([
    getTvDetails(tmdbId, "ar-SA").catch(() => null),
    getTvDetails(tmdbId, "tr-TR").catch(() => null),
    getTvDetails(tmdbId, "en-US").catch(() => null),
  ]);
  // at least one must succeed
  const base = ar || tr || en;
  if (!base) throw new Error(`Failed to fetch TMDB details for ${tmdbId}`);
  return { ar, tr, en, base };
}

export async function getSeasonDetails(tmdbId: number, seasonNumber: number, language = "ar-SA") {
  return tmdbFetch<TmdbSeason>(`/tv/${tmdbId}/season/${seasonNumber}`, { language });
}

export async function getSeasonDetailsMultiLang(tmdbId: number, seasonNumber: number) {
  const [ar, en, tr] = await Promise.all([
    getSeasonDetails(tmdbId, seasonNumber, "ar-SA").catch(() => null),
    getSeasonDetails(tmdbId, seasonNumber, "en-US").catch(() => null),
    getSeasonDetails(tmdbId, seasonNumber, "tr-TR").catch(() => null),
  ]);
  const base = ar || tr || en;
  if (!base) {
    throw new Error(`Failed to fetch TMDB season details for series ${tmdbId}, season ${seasonNumber} in all supported languages`);
  }
  return { ar, en, tr, base };
}

export async function searchTurkishSeries(query: string, page = 1) {
  // search/tv doesn't support origin country filter, so we filter client-side
  return tmdbFetch<TmdbPagedResponse<TmdbTvListItem>>("/search/tv", {
    query,
    language: "ar-SA",
    include_adult: false,
    page,
  });
}

export function isTurkishSeries(item: { original_language?: string; origin_country?: string[] }) {
  const lang = (item.original_language || "").toLowerCase();
  const countries = (item.origin_country || []).map((c) => c.toUpperCase());
  return lang === "tr" || countries.includes("TR");
}

export function pickTrailer(videos?: { results: Array<{ key: string; site: string; type: string; official?: boolean; name?: string }> }) {
  const list = videos?.results || [];
  const yt = list.filter((v) => v.site === "YouTube");
  const preferred =
    yt.find((v) => v.type === "Trailer" && v.official) ||
    yt.find((v) => v.type === "Trailer") ||
    yt.find((v) => v.type === "Teaser") ||
    yt[0];
  return preferred?.key || null;
}

export function mapTmdbStatus(status: string | null | undefined):
  | "RETURNING" | "ENDED" | "CANCELED" | "IN_PRODUCTION" | "PLANNED" | "RUMORED" | "UNKNOWN" {
  switch (status) {
    case "Returning Series":
      return "RETURNING";
    case "Ended":
      return "ENDED";
    case "Canceled":
      return "CANCELED";
    case "In Production":
      return "IN_PRODUCTION";
    case "Planned":
      return "PLANNED";
    case "Pilot":
    case "Rumored":
      return "RUMORED";
    default:
      return "UNKNOWN";
  }
}
