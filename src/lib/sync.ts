import prisma from "./prisma";
import {
  discoverTurkishSeries,
  getTvDetailsMultiLang,
  getSeasonDetailsMultiLang,
  isTurkishSeries,
  mapTmdbStatus,
  pickTrailer,
} from "./tmdb";
import { buildSeriesSlug } from "./utils";
import type { Prisma } from "@prisma/client";

type SyncSummary = {
  scanned: number;
  created: number;
  updated: number;
  skipped: number;
  errors: number;
};

function toDate(value?: string | null) {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

function pickOverview(ar?: string | null, tr?: string | null, en?: string | null) {
  const clean = (v?: string | null) => (v && v.trim() ? v.trim() : null);
  return {
    overviewAr: clean(ar),
    overviewTr: clean(tr),
    overviewEn: clean(en),
  };
}

async function logSyncStart(type: "SERIES" | "EPISODES" | "RATINGS" | "FULL" | "MANUAL", seriesId?: number) {
  return prisma.syncLog.create({
    data: { type, status: "RUNNING", seriesId: seriesId ?? null, startedAt: new Date() },
  });
}

async function logSyncEnd(
  id: number,
  status: "SUCCESS" | "FAILED",
  message: string,
  details?: unknown
) {
  return prisma.syncLog.update({
    where: { id },
    data: { status, message, details: details as Prisma.InputJsonValue, finishedAt: new Date() },
  });
}

export async function upsertSeriesFromTmdbId(tmdbId: number): Promise<"created" | "updated" | "skipped"> {
  const { ar, tr, en, base } = await getTvDetailsMultiLang(tmdbId);

  // Safety: only Turkish shows
  if (!isTurkishSeries(base)) {
    return "skipped";
  }

  const existing = await prisma.series.findUnique({ where: { tmdbId } });
  const nameAr = ar?.name?.trim() || null;
  const nameTr = tr?.name?.trim() || base.original_name?.trim() || null;
  const nameEn = en?.name?.trim() || null;
  const originalName = base.original_name?.trim() || nameTr || nameEn || nameAr || `TMDB ${tmdbId}`;

  // Never overwrite manual editorial title/overview if locked.
  const manualLock = existing?.isManualLock ?? false;
  const overviews = pickOverview(ar?.overview, tr?.overview, en?.overview);

  const slug = existing?.slug || buildSeriesSlug(nameEn || nameTr || originalName || String(tmdbId), tmdbId);
  const trailerKey = pickTrailer(ar?.videos) || pickTrailer(en?.videos) || pickTrailer(tr?.videos);

  const data = {
    tmdbId,
    slug,
    nameAr: manualLock && existing?.nameAr ? existing.nameAr : nameAr,
    nameTr,
    nameEn,
    originalName,
    overviewAr: manualLock && existing?.overviewAr ? existing.overviewAr : overviews.overviewAr,
    overviewTr: overviews.overviewTr,
    overviewEn: overviews.overviewEn,
    posterPath: base.poster_path,
    backdropPath: base.backdrop_path,
    firstAirDate: toDate(base.first_air_date),
    lastAirDate: toDate(base.last_air_date),
    status: mapTmdbStatus(base.status),
    voteAverage: base.vote_average || 0,
    voteCount: base.vote_count || 0,
    popularity: base.popularity || 0,
    numberOfSeasons: base.number_of_seasons || 0,
    numberOfEpisodes: base.number_of_episodes || 0,
    episodeRunTime: base.episode_run_time?.[0] ?? null,
    genres: (base.genres || []).map((g) => g.name).filter(Boolean),
    networks: (base.networks || []).map((n) => n.name).filter(Boolean),
    originCountry: base.origin_country || [],
    originalLanguage: base.original_language || "tr",
    trailerKey,
    nextEpisodeAirDate: toDate(base.next_episode_to_air?.air_date),
    lastSyncedAt: new Date(),
  };

  const series = await prisma.series.upsert({
    where: { tmdbId },
    create: data,
    update: data,
  });

  // Seasons (metadata only; episodes synced separately for efficiency)
  for (const s of base.seasons || []) {
    if (s.season_number < 0) continue;
    await prisma.season.upsert({
      where: { seriesId_seasonNumber: { seriesId: series.id, seasonNumber: s.season_number } },
      create: {
        tmdbId: s.id,
        seriesId: series.id,
        seasonNumber: s.season_number,
        name: s.name || `الموسم ${s.season_number}`,
        overview: s.overview || null,
        posterPath: s.poster_path,
        airDate: toDate(s.air_date),
        episodeCount: s.episode_count || 0,
      },
      update: {
        tmdbId: s.id,
        name: s.name || `الموسم ${s.season_number}`,
        overview: s.overview || null,
        posterPath: s.poster_path,
        airDate: toDate(s.air_date),
        episodeCount: s.episode_count || 0,
      },
    });
  }

  // Cast (top 18)
  const cast = (base.credits?.cast || []).slice(0, 18);
  // Replace cast for simplicity but keep stable (delete+insert is ok for synced data)
  await prisma.castMember.deleteMany({ where: { seriesId: series.id } });
  if (cast.length > 0) {
    await prisma.castMember.createMany({
      data: cast.map((c, idx) => ({
        tmdbId: c.id,
        seriesId: series.id,
        name: c.name,
        character: c.character || null,
        profilePath: c.profile_path,
        order: c.order ?? idx,
      })),
      skipDuplicates: true,
    });
  }

  return existing ? "updated" : "created";
}

export async function syncTurkishSeriesCatalog(maxPages = 5): Promise<SyncSummary> {
  const log = await logSyncStart("SERIES");
  const summary: SyncSummary = { scanned: 0, created: 0, updated: 0, skipped: 0, errors: 0 };
  const seen = new Set<number>();

  try {
    // Strategy: pull popular Turkish series (TR) and also Turkish-language shows.
    const queries: Array<{ label: string; params: Record<string, any> }> = [
      { label: "popular_tr", params: { sort_by: "popularity.desc", with_original_language: "tr", with_origin_country: "TR" } },
      { label: "vote_tr", params: { sort_by: "vote_average.desc", with_original_language: "tr", with_origin_country: "TR", "vote_count.gte": 50 } },
      { label: "airing_tr", params: { sort_by: "popularity.desc", with_original_language: "tr", with_origin_country: "TR", "first_air_date.gte": "2015-01-01" } },
    ];

    // Persist an independent page cursor for each discovery query. This lets
    // daily runs gradually traverse the full TMDB result set instead of
    // repeatedly importing only the first few (most popular) pages.
    const pagesPerQuery = Number.isFinite(maxPages) && maxPages > 0
      ? Math.max(1, Math.floor(maxPages))
      : 5;

    for (const q of queries) {
      const cursorKey = `tmdb_catalog_cursor_${q.label}`;
      const savedCursor = await prisma.siteSetting.findUnique({
        where: { key: cursorKey },
        select: { value: true },
      });
      let page = Math.max(1, Math.floor(Number(savedCursor?.value) || 1));

      for (let pageCount = 0; pageCount < pagesPerQuery; pageCount++) {
        let res = await discoverTurkishSeries({ page, ...q.params });
        // TMDB currently supports at most 500 discover pages. If the result
        // set shrinks below our saved cursor, safely restart this query at 1.
        const totalPages = Math.max(1, Math.min(500, res.total_pages || 1));
        if (page > totalPages) {
          page = 1;
          res = await discoverTurkishSeries({ page, ...q.params });
        }

        const errorsBeforePage = summary.errors;
        for (const item of res.results || []) {
          if (!isTurkishSeries(item)) continue;
          if (seen.has(item.id)) continue;
          seen.add(item.id);
          summary.scanned++;
          try {
            const result = await upsertSeriesFromTmdbId(item.id);
            if (result === "created") summary.created++;
            else if (result === "updated") summary.updated++;
            else summary.skipped++;
          } catch (err) {
            summary.errors++;
            console.error("sync series item error", item.id, err);
          }
        }

        // Retry this whole page on the next run if any item failed. Reprocessing
        // successful items is safe because series and seasons use upserts.
        if (summary.errors > errorsBeforePage) {
          console.warn("catalog cursor retained for retry", q.label, page);
          break;
        }

        // Advance only after every eligible item on this page was processed.
        const nextPage = page >= totalPages ? 1 : page + 1;
        await prisma.siteSetting.upsert({
          where: { key: cursorKey },
          create: { key: cursorKey, value: String(nextPage) },
          update: { value: String(nextPage) },
        });
        page = nextPage;
      }
    }

    await logSyncEnd(
      log.id,
      summary.errors > 0 ? "FAILED" : "SUCCESS",
      `تمت مزامنة المسلسلات: ${summary.created} جديد، ${summary.updated} تحديث، ${summary.errors} أخطاء`,
      summary
    );
    return summary;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown sync error";
    await logSyncEnd(log.id, "FAILED", message, summary);
    throw err;
  }
}

export async function syncRecentEpisodes(): Promise<SyncSummary> {
  const log = await logSyncStart("EPISODES");
  const summary: SyncSummary = { scanned: 0, created: 0, updated: 0, skipped: 0, errors: 0 };

  try {
    // Only sync series that are active or recently updated / airing soon
    const since = new Date();
    since.setDate(since.getDate() - 120);
    const seriesList = await prisma.series.findMany({
      where: {
        isHidden: false,
        OR: [
          { status: "RETURNING" },
          { status: "IN_PRODUCTION" },
          { nextEpisodeAirDate: { not: null } },
          { lastAirDate: { gte: since } },
        ],
      },
      select: { id: true, tmdbId: true, nameAr: true, nameTr: true, numberOfSeasons: true },
      orderBy: [{ nextEpisodeAirDate: "desc" }, { popularity: "desc" }],
      take: 60, // cap to respect API limits
    });

    for (const s of seriesList) {
      summary.scanned++;
      try {
        // refresh details for next episode date & counts
        await upsertSeriesFromTmdbId(s.tmdbId);

        const full = await prisma.series.findUnique({
          where: { id: s.id },
          include: { seasons: { select: { id: true, seasonNumber: true, episodeCount: true } } },
        });
        if (!full) continue;

        // Sync last 2 seasons max, and only recent seasons with episodes
        const seasonsToSync = full.seasons
          .filter((se) => se.seasonNumber > 0 && se.episodeCount > 0)
          .sort((a, b) => b.seasonNumber - a.seasonNumber)
          .slice(0, 2);

        for (const season of seasonsToSync) {
          const details = await getSeasonDetailsMultiLang(full.tmdbId, season.seasonNumber);
          const base = details.base;
          if (!base?.episodes) continue;
          for (const ep of base.episodes) {
            // only keep reasonably recent or all episodes in that recent season (small volume)
            // We'll upsert all in last 2 seasons to keep episode pages accurate.
            const airDate = toDate(ep.air_date);
            const arEp = details.ar?.episodes?.find((e) => e.episode_number === ep.episode_number);
            const enEp = details.en?.episodes?.find((e) => e.episode_number === ep.episode_number);
            const trEp = details.tr?.episodes?.find((e) => e.episode_number === ep.episode_number);

            const existing = await prisma.episode.findUnique({
              where: { seriesId_seasonNumber_episodeNumber: { seriesId: full.id, seasonNumber: ep.season_number, episodeNumber: ep.episode_number } },
              select: { id: true },
            });

            await prisma.episode.upsert({
              where: { seriesId_seasonNumber_episodeNumber: { seriesId: full.id, seasonNumber: ep.season_number, episodeNumber: ep.episode_number } },
              create: {
                tmdbId: ep.id,
                seasonId: season.id,
                seriesId: full.id,
                seasonNumber: ep.season_number,
                episodeNumber: ep.episode_number,
                nameAr: arEp?.name || null,
                nameEn: enEp?.name || ep.name || null,
                nameTr: trEp?.name || null,
                overviewAr: arEp?.overview || null,
                overviewEn: enEp?.overview || ep.overview || null,
                overviewTr: trEp?.overview || null,
                stillPath: ep.still_path,
                airDate,
                runtime: ep.runtime ?? null,
                voteAverage: ep.vote_average || 0,
                voteCount: ep.vote_count || 0,
              },
              update: {
                tmdbId: ep.id,
                seasonId: season.id,
                nameAr: arEp?.name || null,
                nameEn: enEp?.name || ep.name || null,
                nameTr: trEp?.name || null,
                overviewAr: arEp?.overview || null,
                overviewEn: enEp?.overview || ep.overview || null,
                overviewTr: trEp?.overview || null,
                stillPath: ep.still_path,
                airDate,
                runtime: ep.runtime ?? null,
                voteAverage: ep.vote_average || 0,
                voteCount: ep.vote_count || 0,
              },
            });

            if (existing) summary.updated++; else summary.created++;
          }
        }
      } catch (err) {
        summary.errors++;
        console.error("sync episodes error for series", s.tmdbId, err);
      }
    }

    await logSyncEnd(
      log.id,
      summary.errors > 0 ? "FAILED" : "SUCCESS",
      `تم تحديث الحلقات: ${summary.created} جديدة، ${summary.updated} محدثة، ${summary.errors} أخطاء`,
      summary
    );
    return summary;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown episodes sync error";
    await logSyncEnd(log.id, "FAILED", message, summary);
    throw err;
  }
}

// Backfill every incomplete season across the full visible catalog.
// Safe to rerun: unique episode keys plus skipDuplicates preserve existing rows.
// Backfill missing episodes in rotating batches across the full visible catalog.
// The persistent cursor prevents every daily run from rescanning the same seasons.
export async function syncMissingEpisodes(maxSeasons = 40): Promise<SyncSummary> {
  const log = await logSyncStart("EPISODES");
  const summary: SyncSummary = { scanned: 0, created: 0, updated: 0, skipped: 0, errors: 0 };
  const cursorKey = "tmdb_episode_backfill_cursor_v1";

  try {
    const allSeasons = await prisma.season.findMany({
      where: {
        episodeCount: { gt: 0 },
        series: { isHidden: false },
      },
      select: {
        id: true,
        seasonNumber: true,
        series: { select: { id: true, tmdbId: true } },
        episodes: { select: { episodeNumber: true } },
      },
      // Stable ordering keeps the saved offset useful between daily runs.
      orderBy: [{ seriesId: "asc" }, { seasonNumber: "asc" }],
    });

    const savedCursor = await prisma.siteSetting.findUnique({
      where: { key: cursorKey },
      select: { value: true },
    });
    let cursor = Math.max(0, Math.floor(Number(savedCursor?.value) || 0));
    if (cursor >= allSeasons.length) cursor = 0;

    const batchSize = Number.isFinite(maxSeasons) && maxSeasons > 0
      ? Math.max(1, Math.floor(maxSeasons))
      : maxSeasons === Number.POSITIVE_INFINITY
        ? allSeasons.length
        : 40;
    const seasons = allSeasons.slice(cursor, cursor + batchSize);
    // Keep the displayed cursor aligned with the last successfully saved position.
    let nextCursor = cursor;

    console.log(
      `episodes backfill: checking seasons ${cursor + 1}-${cursor + seasons.length} of ${allSeasons.length}`
    );

    for (let index = 0; index < seasons.length; index++) {
      const season = seasons[index];
      summary.scanned++;
      try {
        const details = await getSeasonDetailsMultiLang(season.series.tmdbId, season.seasonNumber);
        const baseEpisodes = details.base?.episodes;

        if (!baseEpisodes?.length) {
          summary.skipped++;
        } else {
          const storedNumbers = new Set(season.episodes.map((episode) => episode.episodeNumber));
          const missingEpisodes = baseEpisodes.filter((episode) => !storedNumbers.has(episode.episode_number));

          if (missingEpisodes.length === 0) {
            summary.skipped++;
          } else {
            const rows = missingEpisodes.map((ep) => {
              const arEp = details.ar?.episodes?.find((e) => e.episode_number === ep.episode_number);
              const enEp = details.en?.episodes?.find((e) => e.episode_number === ep.episode_number);
              const trEp = details.tr?.episodes?.find((e) => e.episode_number === ep.episode_number);
              return {
                tmdbId: ep.id,
                seasonId: season.id,
                seriesId: season.series.id,
                seasonNumber: ep.season_number,
                episodeNumber: ep.episode_number,
                nameAr: arEp?.name || null,
                nameEn: enEp?.name || ep.name || null,
                nameTr: trEp?.name || null,
                overviewAr: arEp?.overview || null,
                overviewEn: enEp?.overview || ep.overview || null,
                overviewTr: trEp?.overview || null,
                stillPath: ep.still_path ?? null,
                airDate: toDate(ep.air_date),
                runtime: ep.runtime ?? null,
                voteAverage: ep.vote_average || 0,
                voteCount: ep.vote_count || 0,
              };
            });

            const result = await prisma.episode.createMany({ data: rows, skipDuplicates: true });
            summary.created += result.count;
            summary.skipped += rows.length - result.count;
          }
        }

        // Persist progress only after a season was processed successfully.
        const persistedNextCursor = cursor + index + 1 >= allSeasons.length ? 0 : cursor + index + 1;
        await prisma.siteSetting.upsert({
          where: { key: cursorKey },
          create: { key: cursorKey, value: String(persistedNextCursor) },
          update: { value: String(persistedNextCursor) },
        });
        nextCursor = persistedNextCursor;
      } catch (err) {
        summary.errors++;
        console.error("sync missing episodes error", season.series.tmdbId, season.seasonNumber, err);
        // Keep the cursor on this season so the next scheduled run retries it.
        break;
      }

      if (summary.scanned % 10 === 0) {
        console.log(
          `episodes backfill progress: ${summary.scanned}/${seasons.length} seasons, created=${summary.created}, errors=${summary.errors}`
        );
      }
    }

    await logSyncEnd(
      log.id,
      summary.errors > 0 ? "FAILED" : "SUCCESS",
      `تم فحص ${summary.scanned} موسم في هذه الدفعة وإضافة ${summary.created} حلقة ناقصة من أصل ${allSeasons.length} موسم، مع ${summary.errors} أخطاء`,
      {
        ...summary,
        cursor,
        nextCursor,
        totalSeasons: allSeasons.length,
        batchSize,
      }
    );
    return summary;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown episodes backfill error";
    await logSyncEnd(log.id, "FAILED", message, summary);
    throw err;
  }
}

export async function syncRatingsAndPopularity(): Promise<SyncSummary> {
  const log = await logSyncStart("RATINGS");
  const summary: SyncSummary = { scanned: 0, created: 0, updated: 0, skipped: 0, errors: 0 };
  try {
    const seriesList = await prisma.series.findMany({
      where: { isHidden: false },
      select: { id: true, tmdbId: true },
      orderBy: { popularity: "desc" },
      take: 120,
    });
    for (const s of seriesList) {
      summary.scanned++;
      try {
        const result = await upsertSeriesFromTmdbId(s.tmdbId);
        if (result === "updated") summary.updated++;
        else if (result === "created") summary.created++;
        else summary.skipped++;
      } catch (err) {
        summary.errors++;
        console.error("ratings sync error", s.tmdbId, err);
      }
    }
    await logSyncEnd(
      log.id,
      summary.errors > 0 ? "FAILED" : "SUCCESS",
      `تم تحديث التقييمات والشعبية لـ ${summary.updated} مسلسل، مع ${summary.errors} أخطاء`,
      summary
    );
    return summary;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown ratings sync error";
    await logSyncEnd(log.id, "FAILED", message, summary);
    throw err;
  }
}

export async function getLastSuccessfulSync() {
  return prisma.syncLog.findFirst({
    where: { status: "SUCCESS" },
    orderBy: { finishedAt: "desc" },
  });
}
