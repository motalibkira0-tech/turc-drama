import type { Prisma } from "@prisma/client";
import prisma from "./prisma";
import {
  OFFICIAL_YOUTUBE_CHANNELS,
  isFullEpisodeTitle,
  normalizeTr,
  parseEpisodeInfoFromTitle,
  youtubeWatchUrl,
  type OfficialYouTubeChannel,
} from "./youtube";

const YT_API_BASE = "https://www.googleapis.com/youtube/v3";
const DEFAULT_MAX_PAGES_PER_CHANNEL = 10; // 50 uploads per page
const MAX_PAGES_PER_CHANNEL = 20;
const MAX_DATE_DIFF_DAYS = 21;
const MIN_FULL_EPISODE_SECONDS = 10 * 60;

// Tokens allowed before a series name in titles that are still full episodes
// (e.g. "Full Bölüm | Kızılcık Şerbeti 152. Bölüm").
const FULL_PREFIX_TOKENS = new Set([
  "full", "bolum", "tek", "parca", "yeni", "son", "final", "hd", "4k", "1080p", "720p", "izle", "|", "-", "·", ":",
]);

export type YouTubeSyncResult = {
  scanned: number;
  created: number;
  updated: number;
  skipped: number;
  errors: number;
  missingKey?: boolean;
  channels?: number;
  uploads?: number;
  candidates?: number;
  matched?: number;
};

export type UploadVideo = {
  videoId: string;
  title: string;
  publishedAt: Date;
  channelName: string;
};

export type MatchableSeries = {
  id: number;
  nameAr?: string | null;
  nameTr?: string | null;
  nameEn?: string | null;
  originalName?: string | null;
};

export type MatchableEpisode = {
  id: number;
  seriesId: number;
  seasonNumber: number;
  episodeNumber: number;
  nameTr?: string | null;
  airDate?: Date | null;
  videoUrl?: string | null;
};

export type PlannedMatch = {
  episodeId: number;
  videoId: string;
  title: string;
  channelName: string;
  publishedAt: Date;
  dateDiff: number;
  score: number;
};

type PlaylistItemsResponse = {
  nextPageToken?: string;
  items?: Array<{
    snippet?: {
      title?: string;
      publishedAt?: string;
      channelTitle?: string;
      resourceId?: { videoId?: string };
    };
    contentDetails?: { videoId?: string };
  }>;
};

type VideosResponse = {
  items?: Array<{
    id: string;
    contentDetails?: { duration?: string };
    status?: { embeddable?: boolean; privacyStatus?: string; uploadStatus?: string };
    statistics?: { viewCount?: string };
  }>;
};

type VideoDetails = {
  embeddable: boolean;
  privacyStatus: string;
  durationSeconds: number;
  viewCount: number;
};

class YouTubeApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function ytFetch<T>(
  path: string,
  params: Record<string, string | number | undefined>,
  apiKey: string
): Promise<T> {
  const url = new URL(`${YT_API_BASE}${path}`);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") url.searchParams.set(key, String(value));
  }
  url.searchParams.set("key", apiKey);

  let lastErr: unknown;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url.toString(), { headers: { Accept: "application/json" }, cache: "no-store" });
      const json: unknown = await res.json().catch(() => null);
      if (res.status === 429 || res.status >= 500) {
        const errObj = (json as { error?: { message?: string } } | null)?.error;
        const apiErr = new YouTubeApiError(`YouTube API HTTP ${res.status}: ${errObj?.message || "temporary error"}`, res.status);
        if (attempt < 2) {
          await sleep(1000 * (attempt + 1));
          lastErr = apiErr;
          continue;
        }
        throw apiErr;
      }
      if (!res.ok) {
        const errObj = (json as { error?: { message?: string; errors?: Array<{ reason?: string }> } } | null)?.error;
        const reason = errObj?.errors?.[0]?.reason ? ` ${errObj.errors[0].reason}` : "";
        throw new YouTubeApiError(
          `YouTube API error (${res.status}${reason}): ${errObj?.message || "request failed"}`,
          res.status
        );
      }
      return json as T;
    } catch (err) {
      if (err instanceof YouTubeApiError) throw err;
      lastErr = err;
      if (attempt < 2) {
        await sleep(800 * (attempt + 1));
        continue;
      }
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error("YouTube API request failed");
}

function parseIsoDuration(iso: string): number {
  const m = iso.match(/^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/);
  if (!m) return 0;
  const days = Number(m[1] || 0);
  const hours = Number(m[2] || 0);
  const minutes = Number(m[3] || 0);
  const seconds = Number(m[4] || 0);
  return days * 86400 + hours * 3600 + minutes * 60 + seconds;
}

async function listChannelUploads(
  channel: OfficialYouTubeChannel,
  apiKey: string,
  maxPages: number
): Promise<UploadVideo[]> {
  const out: UploadVideo[] = [];
  let pageToken: string | undefined;

  for (let page = 0; page < maxPages; page++) {
    const res = await ytFetch<PlaylistItemsResponse>(
      "/playlistItems",
      {
        part: "snippet,contentDetails",
        playlistId: channel.uploadsPlaylistId,
        maxResults: 50,
        pageToken,
      },
      apiKey
    );

    for (const item of res.items || []) {
      const videoId = item.contentDetails?.videoId || item.snippet?.resourceId?.videoId;
      const title = (item.snippet?.title || "").trim();
      const publishedAt = new Date(item.snippet?.publishedAt || "");
      if (!videoId || !title || Number.isNaN(publishedAt.getTime())) continue;
      if (/^(private video|deleted video)$/i.test(title)) continue;
      out.push({ videoId, title, publishedAt, channelName: channel.name });
    }

    if (!res.nextPageToken) break;
    pageToken = res.nextPageToken;
  }

  return out;
}

async function fetchVideoDetails(videoIds: string[], apiKey: string): Promise<Map<string, VideoDetails>> {
  const map = new Map<string, VideoDetails>();
  for (let i = 0; i < videoIds.length; i += 50) {
    const chunk = videoIds.slice(i, i + 50);
    const res = await ytFetch<VideosResponse>(
      "/videos",
      {
        part: "contentDetails,status,statistics",
        id: chunk.join(","),
        maxResults: 50,
      },
      apiKey
    );
    for (const item of res.items || []) {
      map.set(item.id, {
        embeddable: item.status?.embeddable === true,
        privacyStatus: item.status?.privacyStatus || "",
        durationSeconds: parseIsoDuration(item.contentDetails?.duration || ""),
        viewCount: Number(item.statistics?.viewCount || 0),
      });
    }
  }
  return map;
}

type SeriesContext = {
  direct: Map<string, MatchableEpisode>;
  byNameNumber: Map<number, MatchableEpisode>;
  absolute: Map<number, MatchableEpisode>;
  byEpisodeNumber: Map<number, MatchableEpisode[]>;
};

function buildSeriesContext(episodes: MatchableEpisode[]): SeriesContext {
  const direct = new Map<string, MatchableEpisode>();
  const byNameNumber = new Map<number, MatchableEpisode>();
  const absolute = new Map<number, MatchableEpisode>();
  const byEpisodeNumber = new Map<number, MatchableEpisode[]>();

  const ordered = [...episodes].sort(
    (a, b) => a.seasonNumber - b.seasonNumber || a.episodeNumber - b.episodeNumber
  );

  for (const ep of ordered) {
    if (ep.seasonNumber >= 0) direct.set(`${ep.seasonNumber}:${ep.episodeNumber}`, ep);
    const list = byEpisodeNumber.get(ep.episodeNumber) || [];
    list.push(ep);
    byEpisodeNumber.set(ep.episodeNumber, list);

    // TMDB tr-TR episode names usually contain the broadcast episode number, e.g. "98. Bölüm".
    if (ep.nameTr) {
      const info = parseEpisodeInfoFromTitle(ep.nameTr);
      if (info && !byNameNumber.has(info.episodeNumber)) {
        byNameNumber.set(info.episodeNumber, ep);
      }
    }
  }

  // Fallback: sequential (absolute) episode numbering across regular seasons.
  const seasons = Array.from(
    new Set(ordered.filter((ep) => ep.seasonNumber > 0).map((ep) => ep.seasonNumber))
  ).sort((a, b) => a - b);
  let offset = 0;
  for (const seasonNumber of seasons) {
    const seasonEpisodes = ordered.filter((ep) => ep.seasonNumber === seasonNumber);
    seasonEpisodes.forEach((ep, idx) => {
      const absoluteNumber = offset + idx + 1;
      if (!absolute.has(absoluteNumber)) absolute.set(absoluteNumber, ep);
    });
    offset += seasonEpisodes.length;
  }

  return { direct, byNameNumber, absolute, byEpisodeNumber };
}

// Pure matching logic (exported for testing): decides which uploaded video corresponds to which episode.
export function planYouTubeMatches(
  videos: UploadVideo[],
  seriesList: MatchableSeries[],
  episodes: MatchableEpisode[],
  maxDateDiffDays = MAX_DATE_DIFF_DAYS
): PlannedMatch[] {
  const epsBySeries = new Map<number, MatchableEpisode[]>();
  for (const ep of episodes) {
    const list = epsBySeries.get(ep.seriesId) || [];
    list.push(ep);
    epsBySeries.set(ep.seriesId, list);
  }
  const contexts = new Map<number, SeriesContext>();
  for (const [seriesId, list] of epsBySeries) {
    contexts.set(seriesId, buildSeriesContext(list));
  }

  const nameIndex: Array<{ norm: string; seriesId: number }> = [];
  const seenName = new Set<string>();
  for (const s of seriesList) {
    for (const raw of [s.nameTr, s.originalName, s.nameEn]) {
      const norm = normalizeTr(raw || "");
      if (norm.length < 3) continue;
      const key = `${s.id}:${norm}`;
      if (seenName.has(key)) continue;
      seenName.add(key);
      nameIndex.push({ norm, seriesId: s.id });
    }
  }
  // Longest series names first to avoid matching a shorter name inside another title.
  nameIndex.sort((a, b) => b.norm.length - a.norm.length);

  const plans: PlannedMatch[] = [];

  for (const video of videos) {
    if (!isFullEpisodeTitle(video.title)) continue;
    const info = parseEpisodeInfoFromTitle(video.title);
    if (!info) continue;

    const titleNorm = normalizeTr(video.title);
    const padded = ` ${titleNorm} `;

    // Longest series name first. Require the series name to look like the
    // subject of the upload: either it starts the title (optionally after
    // "Yeni Bölüm |" / "Full Bölüm |"/ episode-first markers) and is directly
    // followed by "N. Bölüm" (optionally with "Dizisi" / "N. Sezon"), or the
    // episode comes first ("152. Bölüm | Kızılcık Şerbeti").
    // This rejects clips ("Emir ... | Kızılcık Şerbeti 152. Bölüm") and
    // unrelated shows ("Gelin Evi 79. Bölüm").
    let seriesId: number | null = null;
    for (const entry of nameIndex) {
      const idx = padded.indexOf(` ${entry.norm} `);
      if (idx < 0) continue;

      const prefix = titleNorm.slice(0, idx);
      const after = titleNorm.slice(idx + entry.norm.length).trim();
      const prefixTokens = prefix.split(/\s+/).filter(Boolean);
      const startsWithSeries =
        prefixTokens.length === 0 ||
        prefixTokens.every((token) => FULL_PREFIX_TOKENS.has(token) || /^\d{1,4}$/.test(token));
      if (!startsWithSeries) continue;

      const episodeRightAfterSeries =
        /^(?:(?:dizi|dizisi)\s+)?(?:\d{1,2}\s+sezon(?:\s+finali)?\s+)?\d{1,4}\s+bolum(?:\s|$)/.test(after);
      const episodeBeforeSeries =
        /(?:^|\s)\d{1,4}\s+bolum$/.test(prefix.trim()) &&
        after.split(/\s+/).filter(Boolean).length <= 1;
      if (!episodeRightAfterSeries && !episodeBeforeSeries) continue;

      seriesId = entry.seriesId;
      break;
    }
    if (seriesId == null) continue;

    const ctx = contexts.get(seriesId);
    if (!ctx) continue;

    let candidates: MatchableEpisode[] = [];
    const direct =
      info.seasonNumber != null ? ctx.direct.get(`${info.seasonNumber}:${info.episodeNumber}`) : undefined;
    if (direct) {
      candidates = [direct];
    } else {
      // Titles like "Gelin Dizisi 4. Sezon 542. Bölüm" carry the Turkish
      // broadcast season plus the absolute episode number, so fall back to
      // name/absolute numbering when the direct season mapping misses.
      const set = new Map<number, MatchableEpisode>();
      const named = ctx.byNameNumber.get(info.episodeNumber);
      if (named) set.set(named.id, named);
      const abs = ctx.absolute.get(info.episodeNumber);
      if (abs) set.set(abs.id, abs);
      for (const ep of ctx.byEpisodeNumber.get(info.episodeNumber) || []) set.set(ep.id, ep);
      candidates = Array.from(set.values());
    }

    let best: { ep: MatchableEpisode; dateDiff: number; score: number } | null = null;
    for (const ep of candidates) {
      if (ep.videoUrl) continue;

      let dateDiff: number;
      if (ep.airDate) {
        dateDiff = Math.abs(video.publishedAt.getTime() - ep.airDate.getTime()) / 86400000;
        if (dateDiff > maxDateDiffDays) continue;
      } else {
        dateDiff = maxDateDiffDays;
      }

      let score = dateDiff;
      if (ctx.byNameNumber.get(info.episodeNumber)?.id === ep.id) score -= 3;
      else if (ctx.absolute.get(info.episodeNumber)?.id === ep.id) score -= 1;
      if (direct?.id === ep.id) score -= 2;
      if ([" tek parca ", " full bolum ", " full hd "].some((marker) => padded.includes(marker))) {
        score -= 0.5;
      }

      if (!best || score < best.score) {
        best = { ep, dateDiff, score };
      }
    }

    if (best) {
      plans.push({
        episodeId: best.ep.id,
        videoId: video.videoId,
        title: video.title,
        channelName: video.channelName,
        publishedAt: video.publishedAt,
        dateDiff: best.dateDiff,
        score: best.score,
      });
    }
  }

  return plans;
}

async function logSyncEnd(id: number, status: "SUCCESS" | "FAILED", message: string, details: YouTubeSyncResult) {
  await prisma.syncLog
    .update({
      where: { id },
      data: {
        status,
        message,
        details: details as unknown as Prisma.InputJsonValue,
        finishedAt: new Date(),
      },
    })
    .catch(() => undefined);
}

export async function syncYouTubeOfficialVideos(): Promise<YouTubeSyncResult> {
  const apiKey = process.env.YOUTUBE_API_KEY?.trim();
  const summary: YouTubeSyncResult = {
    scanned: 0,
    created: 0,
    updated: 0,
    skipped: 0,
    errors: 0,
    channels: 0,
    uploads: 0,
    candidates: 0,
    matched: 0,
  };

  if (!apiKey) {
    console.log("YOUTUBE_API_KEY is missing — skipping official YouTube sync.");
    return { ...summary, missingKey: true };
  }

  const log = await prisma.syncLog.create({
    data: { type: "EPISODES", status: "RUNNING", startedAt: new Date() },
  });

  try {
    const pages = Math.max(
      1,
      Math.min(
        MAX_PAGES_PER_CHANNEL,
        Number(process.env.YOUTUBE_MAX_PAGES_PER_CHANNEL || DEFAULT_MAX_PAGES_PER_CHANNEL) ||
          DEFAULT_MAX_PAGES_PER_CHANNEL
      )
    );

    const uploadsById = new Map<string, UploadVideo>();
    let firstChannelError: string | null = null;
    for (const channel of OFFICIAL_YOUTUBE_CHANNELS) {
      try {
        const items = await listChannelUploads(channel, apiKey, pages);
        for (const item of items) uploadsById.set(item.videoId, item);
        summary.channels = (summary.channels || 0) + 1;
        console.log(`youtube: ${channel.name} -> ${items.length} uploads`);
      } catch (err) {
        summary.errors++;
        const message = err instanceof Error ? err.message : String(err);
        if (!firstChannelError) firstChannelError = message;
        console.error("youtube channel error", channel.name, message);
      }
      await sleep(120);
    }

    // All channels failing usually means an invalid key or exhausted API quota;
    // surface that as a failed sync instead of silently reporting success.
    if (summary.channels === 0) {
      throw new Error(
        `YouTube sync failed: no official channel could be read (${firstChannelError || "unknown error"})`
      );
    }

    const uploads = Array.from(uploadsById.values());
    summary.uploads = uploads.length;
    summary.scanned = uploads.length;
    console.log(`youtube: ${uploads.length} recent uploads from ${summary.channels} official channels`);

    const [seriesList, episodes] = await Promise.all([
      prisma.series.findMany({
        where: { isHidden: false },
        select: { id: true, nameAr: true, nameTr: true, nameEn: true, originalName: true },
      }),
      prisma.episode.findMany({
        // Regular seasons only: specials (season 0) must never receive an
        // auto-matched regular episode video.
        where: { season: { series: { isHidden: false } }, seasonNumber: { gt: 0 } },
        select: {
          id: true,
          seriesId: true,
          seasonNumber: true,
          episodeNumber: true,
          nameTr: true,
          airDate: true,
          videoUrl: true,
        },
      }),
    ]);

    const plans = planYouTubeMatches(uploads, seriesList, episodes);
    summary.candidates = plans.length;

    let created = 0;
    let skipped = 0;
    if (plans.length > 0) {
      const candidateVideoIds = Array.from(new Set(plans.map((p) => p.videoId)));
      const details = await fetchVideoDetails(candidateVideoIds, apiKey);

      const validPlans = plans.filter((plan) => {
        const detail = details.get(plan.videoId);
        return (
          !!detail &&
          detail.embeddable &&
          detail.privacyStatus === "public" &&
          detail.durationSeconds >= MIN_FULL_EPISODE_SECONDS
        );
      });
      skipped += plans.length - validPlans.length;

      // Choose the best valid video for each episode.
      const bestByEpisode = new Map<number, PlannedMatch & { views: number }>();
      for (const plan of validPlans) {
        const detail = details.get(plan.videoId);
        const views = detail?.viewCount || 0;
        const prev = bestByEpisode.get(plan.episodeId);
        if (!prev || plan.score < prev.score || (plan.score === prev.score && views > prev.views)) {
          bestByEpisode.set(plan.episodeId, { ...plan, views });
        }
      }
      summary.matched = bestByEpisode.size;

      for (const match of bestByEpisode.values()) {
        try {
          // Atomic guard: never overwrite a video already added manually or by an earlier sync.
          const res = await prisma.episode.updateMany({
            where: { id: match.episodeId, videoUrl: null },
            data: { videoUrl: youtubeWatchUrl(match.videoId), videoFormat: "youtube" },
          });
          if (res.count > 0) created += res.count;
          else skipped++;
        } catch (err) {
          summary.errors++;
          console.error("youtube update error", match.episodeId, err instanceof Error ? err.message : err);
        }
      }
    }

    summary.created = created;
    summary.skipped = skipped;

    const errorsNote = summary.errors > 0 ? ` • أخطاء القنوات: ${summary.errors}` : "";
    const message =
      created > 0
        ? `تمت مزامنة فيديوهات YouTube الرسمية: ${created} حلقة جديدة من ${summary.channels} قناة رسمية${errorsNote}`
        : `لم يتم العثور على حلقات جديدة مطابقة على قنوات YouTube الرسمية (${uploads.length} فيديو تم فحصه)${errorsNote}`;

    await logSyncEnd(log.id, "SUCCESS", message, summary);
    console.log(message, summary);
    return summary;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown YouTube sync error";
    await logSyncEnd(log.id, "FAILED", message, summary);
    throw err;
  }
}
