import prisma from "./prisma";
import { Prisma } from "@prisma/client";

export async function getHomeData() {
  const now = new Date();
  const [
    featured,
    latest,
    airing,
    popular,
    topRated,
    upcoming,
    ended,
    latestEpisodes,
    cityFar,
    lastSync,
  ] = await Promise.all([
    prisma.series.findMany({
      where: { isHidden: false, backdropPath: { not: null } },
      orderBy: [{ isPinned: "desc" }, { isFeatured: "desc" }, { popularity: "desc" }],
      take: 6,
    }),
    prisma.series.findMany({
      where: { isHidden: false },
      orderBy: [{ firstAirDate: "desc" }, { createdAt: "desc" }],
      take: 12,
    }),
    prisma.series.findMany({
      where: { isHidden: false, status: "RETURNING" },
      orderBy: [{ popularity: "desc" }],
      take: 12,
    }),
    prisma.series.findMany({
      where: { isHidden: false },
      orderBy: [{ popularity: "desc" }],
      take: 12,
    }),
    prisma.series.findMany({
      where: { isHidden: false, voteCount: { gte: 50 } },
      orderBy: [{ voteAverage: "desc" }, { voteCount: "desc" }],
      take: 12,
    }),
    prisma.series.findMany({
      where: {
        isHidden: false,
        OR: [
          { status: "IN_PRODUCTION" },
          { status: "PLANNED" },
          { firstAirDate: { gt: now } },
        ],
      },
      orderBy: [{ firstAirDate: "asc" }, { popularity: "desc" }],
      take: 12,
    }),
    prisma.series.findMany({
      where: { isHidden: false, status: "ENDED" },
      orderBy: [{ lastAirDate: "desc" }, { popularity: "desc" }],
      take: 12,
    }),
    prisma.episode.findMany({
      where: { airDate: { lte: now } },
      orderBy: [{ airDate: "desc" }, { createdAt: "desc" }],
      take: 100,
      include: { season: { include: { series: { select: { id: true, slug: true, nameAr: true, nameTr: true, originalName: true, posterPath: true, isHidden: true } } } } },
    }),
    prisma.series.findMany({
      where: {
        isHidden: false,
        OR: [
          { nameAr: { contains: "المدينة البعيدة", mode: "insensitive" } },
          { nameTr: { contains: "Uzak", mode: "insensitive" } },
          { originalName: { contains: "Uzak", mode: "insensitive" } },
          { nameEn: { contains: "Uzak", mode: "insensitive" } },
        ],
      },
      orderBy: { popularity: "desc" },
      take: 6,
    }),
    prisma.syncLog.findFirst({ where: { status: "SUCCESS" }, orderBy: { finishedAt: "desc" } }),
  ]);

  // Show only the newest available episode for each series to keep this section diverse.
  const seenLatestSeries = new Set<number>();
  const visibleLatestEpisodes = latestEpisodes.filter((e) => {
    const series = e.season?.series;
    if (!series || series.isHidden || seenLatestSeries.has(series.id)) return false;
    seenLatestSeries.add(series.id);
    return true;
  }).slice(0, 12);

  return {
    featured,
    latest,
    airing,
    popular,
    topRated,
    upcoming,
    ended,
    latestEpisodes: visibleLatestEpisodes,
    cityFar,
    lastSync,
  };
}

export async function getSeriesBySlug(slug: string) {
  return prisma.series.findUnique({
    where: { slug },
    include: {
      seasons: {
        orderBy: { seasonNumber: "asc" },
        include: {
          episodes: {
            orderBy: { episodeNumber: "asc" },
            select: { id: true, seasonNumber: true, episodeNumber: true, nameAr: true, nameEn: true, airDate: true, stillPath: true, runtime: true, videoUrl: true },
          },
        },
      },
      cast: { orderBy: { order: "asc" } },
    },
  });
}

export async function getEpisode(seriesSlug: string, seasonNumber: number, episodeNumber: number) {
  const series = await prisma.series.findUnique({
    where: { slug: seriesSlug },
    select: { id: true, slug: true, nameAr: true, nameTr: true, originalName: true, posterPath: true, backdropPath: true },
  });
  if (!series) return null;

  const episode = await prisma.episode.findFirst({
    where: { seriesId: series.id, seasonNumber, episodeNumber },
  });
  if (!episode) return null;

  const [prev, next] = await Promise.all([
    prisma.episode.findFirst({
      where: {
        seriesId: series.id,
        OR: [
          { seasonNumber, episodeNumber: { lt: episodeNumber } },
          { seasonNumber: { lt: seasonNumber } },
        ],
      },
      orderBy: [{ seasonNumber: "desc" }, { episodeNumber: "desc" }],
      select: { seasonNumber: true, episodeNumber: true },
    }),
    prisma.episode.findFirst({
      where: {
        seriesId: series.id,
        OR: [
          { seasonNumber, episodeNumber: { gt: episodeNumber } },
          { seasonNumber: { gt: seasonNumber } },
        ],
      },
      orderBy: [{ seasonNumber: "asc" }, { episodeNumber: "asc" }],
      select: { seasonNumber: true, episodeNumber: true },
    }),
  ]);

  return { series, episode, prev, next };
}

export async function getSimilarSeries(seriesId: number, genres: string[]) {
  if (genres.length === 0) {
    return prisma.series.findMany({ where: { isHidden: false, id: { not: seriesId } }, orderBy: { popularity: "desc" }, take: 6 });
  }
  return prisma.series.findMany({
    where: {
      isHidden: false,
      id: { not: seriesId },
      genres: { hasSome: genres },
    },
    orderBy: [{ popularity: "desc" }],
    take: 6,
  });
}

export type SearchFilters = {
  q?: string;
  year?: string;
  genre?: string;
  status?: string;
  minRating?: string;
  sort?: string;
  page?: string;
};

export async function searchSeries(filters: SearchFilters) {
  const q = (filters.q || "").trim();
  const year = filters.year ? Number(filters.year) : undefined;
  const minRating = filters.minRating ? Number(filters.minRating) : undefined;
  const page = Math.max(1, Number(filters.page || "1") || 1);
  const pageSize = 24;

  const where: Prisma.SeriesWhereInput = { isHidden: false };

  if (q) {
    // Basic normalization for common Arabic letter variants
    const normalized = q
      .replace(/[أإآ]/g, "ا")
      .replace(/ة/g, "ه")
      .replace(/ى/g, "ي")
      .replace(/ؤ/g, "و")
      .replace(/ئ/g, "ي");
    // We'll search using original q across multiple fields; DB contains Arabic/Turkish/English names.
    // For better Arabic-insensitive matching we use contains mode insensitive.
    where.OR = [
      { nameAr: { contains: q, mode: "insensitive" } },
      { nameTr: { contains: q, mode: "insensitive" } },
      { nameEn: { contains: q, mode: "insensitive" } },
      { originalName: { contains: q, mode: "insensitive" } },
      { nameAr: { contains: normalized, mode: "insensitive" } },
      { cast: { some: { name: { contains: q, mode: "insensitive" } } } },
      { cast: { some: { character: { contains: q, mode: "insensitive" } } } },
    ];
  }

  if (year && Number.isFinite(year)) {
    const start = new Date(Date.UTC(year, 0, 1));
    const end = new Date(Date.UTC(year + 1, 0, 1));
    where.firstAirDate = { gte: start, lt: end };
  }

  if (filters.genre) {
    where.genres = { has: filters.genre };
  }

  if (filters.status) {
    where.status = filters.status as any;
  }

  if (minRating && Number.isFinite(minRating)) {
    where.voteAverage = { gte: minRating };
  }

  let orderBy: Prisma.SeriesOrderByWithRelationInput[] = [{ popularity: "desc" }];
  switch (filters.sort) {
    case "rating":
      orderBy = [{ voteAverage: "desc" }, { voteCount: "desc" }];
      break;
    case "latest":
      orderBy = [{ firstAirDate: "desc" }];
      break;
    case "episodes":
      orderBy = [{ numberOfEpisodes: "desc" }];
      break;
    case "name":
      orderBy = [{ nameAr: "asc" }];
      break;
    default:
      orderBy = [{ popularity: "desc" }];
  }

  const [items, total] = await Promise.all([
    prisma.series.findMany({ where, orderBy, skip: (page - 1) * pageSize, take: pageSize }),
    prisma.series.count({ where }),
  ]);

  return { items, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
}

export async function getSchedule() {
  const now = new Date();
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 14);

  const episodes = await prisma.episode.findMany({
    where: {
      airDate: { gte: start, lte: end },
    },
    orderBy: [{ airDate: "asc" }],
    include: {
      season: {
        include: {
          series: { select: { slug: true, nameAr: true, nameTr: true, originalName: true, posterPath: true, backdropPath: true, isHidden: true } },
        },
      },
    },
  });

  return episodes.filter((e) => e.season?.series && !e.season.series.isHidden);
}

export async function getArticles(limit = 12) {
  return prisma.article.findMany({
    where: { status: "PUBLISHED", publishedAt: { lte: new Date() } },
    orderBy: [{ publishedAt: "desc" }],
    take: limit,
    include: { series: { select: { slug: true, nameAr: true, nameTr: true, originalName: true } } },
  });
}

export async function getArticleBySlug(slug: string) {
  return prisma.article.findUnique({
    where: { slug },
    include: { series: { select: { slug: true, nameAr: true, nameTr: true, originalName: true, posterPath: true } } },
  });
}

export async function getDistinctGenres() {
  const rows = await prisma.series.findMany({ where: { isHidden: false }, select: { genres: true } });
  const set = new Set<string>();
  for (const r of rows) for (const g of r.genres) if (g) set.add(g);
  return Array.from(set).sort((a, b) => a.localeCompare(b, "ar"));
}

export async function getDistinctYears() {
  const rows = await prisma.series.findMany({
    where: { isHidden: false, firstAirDate: { not: null } },
    select: { firstAirDate: true },
  });
  const set = new Set<number>();
  for (const r of rows) if (r.firstAirDate) set.add(r.firstAirDate.getFullYear());
  return Array.from(set).sort((a, b) => b - a);
}
