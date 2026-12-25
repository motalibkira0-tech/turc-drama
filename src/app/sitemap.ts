import type { MetadataRoute } from "next";
import prisma from "@/lib/prisma";
import { SITE_URL } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = SITE_URL;

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: "hourly", priority: 1 },
    { url: `${base}/search`, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/schedule`, changeFrequency: "hourly", priority: 0.9 },
    { url: `${base}/articles`, changeFrequency: "daily", priority: 0.8 },
    { url: `${base}/favorites`, changeFrequency: "weekly", priority: 0.3 },
    { url: `${base}/about`, changeFrequency: "monthly", priority: 0.3 },
    { url: `${base}/privacy`, changeFrequency: "monthly", priority: 0.2 },
  ];

  try {
    const [series, episodes, articles] = await Promise.all([
      prisma.series.findMany({ where: { isHidden: false }, select: { slug: true, updatedAt: true }, orderBy: { updatedAt: "desc" } }),
      prisma.episode.findMany({
        select: { seasonNumber: true, episodeNumber: true, updatedAt: true, season: { select: { series: { select: { slug: true, isHidden: true } } } } },
        orderBy: { updatedAt: "desc" },
        take: 1000,
      }),
      prisma.article.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } }),
    ]);

    const seriesRoutes: MetadataRoute.Sitemap = series.map((s) => ({
      url: `${base}/series/${s.slug}`,
      lastModified: s.updatedAt,
      changeFrequency: "daily",
      priority: 0.8,
    }));

    const episodeRoutes: MetadataRoute.Sitemap = episodes
      .filter((e) => e.season?.series && !e.season.series.isHidden)
      .map((e) => ({
        url: `${base}/series/${e.season!.series!.slug}/season/${e.seasonNumber}/episode/${e.episodeNumber}`,
        lastModified: e.updatedAt,
        changeFrequency: "weekly",
        priority: 0.6,
      }));

    const articleRoutes: MetadataRoute.Sitemap = articles.map((a) => ({
      url: `${base}/articles/${a.slug}`,
      lastModified: a.updatedAt,
      changeFrequency: "weekly",
      priority: 0.7,
    }));

    return [...staticRoutes, ...seriesRoutes, ...episodeRoutes, ...articleRoutes];
  } catch {
    // During first build without DB, return static routes only
    return staticRoutes;
  }
}
