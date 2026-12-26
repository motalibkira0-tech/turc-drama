import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { extractYouTubeVideoId } from "@/lib/youtube";
import { z } from "zod";

const ALLOWED_FORMATS = new Set(["", "mp4", "hls", "youtube"]);
const createSchema = z.object({
  seriesId: z.number().int().positive(),
  seasonNumber: z.number().int().min(0).max(100),
  episodes: z.array(z.object({
    episodeNumber: z.number().int().positive().max(10000),
    nameAr: z.string().trim().max(300).optional().nullable(),
    nameEn: z.string().trim().max(300).optional().nullable(),
    airDate: z.string().refine((value) => !Number.isNaN(Date.parse(value)), "تاريخ الحلقة غير صالح").optional().nullable(),
    runtime: z.number().int().positive().max(1000).optional().nullable(),
  })).min(1).max(200),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const seriesId = Number(searchParams.get("seriesId"));
  if (!seriesId) return NextResponse.json({ error: "Missing seriesId" }, { status: 400 });

  const series = await prisma.series.findUnique({
    where: { id: seriesId },
    select: { id: true, slug: true, nameAr: true, nameTr: true, originalName: true },
  });
  if (!series) return NextResponse.json({ error: "المسلسل غير موجود" }, { status: 404 });

  const episodes = await prisma.episode.findMany({
    where: { seriesId },
    orderBy: [{ seasonNumber: "asc" }, { episodeNumber: "asc" }],
    select: {
      id: true, seasonNumber: true, episodeNumber: true, nameAr: true, nameEn: true,
      airDate: true, runtime: true, videoUrl: true, videoFormat: true,
    },
  });
  return NextResponse.json({ series, episodes });
}

export async function PATCH(request: Request) {
  const body = await request.json().catch(() => null);
  const id = Number(body?.id);
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const episode = await prisma.episode.findUnique({
    where: { id },
    select: { id: true, seasonNumber: true, episodeNumber: true, seriesId: true },
  });
  if (!episode) return NextResponse.json({ error: "الحلقة غير موجودة" }, { status: 404 });

  const series = await prisma.series.findUnique({
    where: { id: episode.seriesId },
    select: { slug: true },
  });
  if (!series) return NextResponse.json({ error: "المسلسل غير موجود" }, { status: 404 });

  const rawUrl = typeof body?.videoUrl === "string" ? body.videoUrl.trim() : "";
  let videoUrl: string | null = null;
  if (rawUrl) {
    if (rawUrl.length > 4000) return NextResponse.json({ error: "رابط الفيديو طويل جدًا" }, { status: 400 });
    try {
      const parsed = new URL(rawUrl);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") throw new Error("bad protocol");
    } catch {
      return NextResponse.json({ error: "رابط الفيديو غير صالح (يجب أن يبدأ بـ http:// أو https://)" }, { status: 400 });
    }
    videoUrl = rawUrl;
  }

  const rawFormat = typeof body?.videoFormat === "string" ? body.videoFormat.trim().toLowerCase() : "";
  if (!ALLOWED_FORMATS.has(rawFormat)) {
    return NextResponse.json({ error: "صيغة الفيديو يجب أن تكون mp4 أو hls أو youtube أو تلقائي" }, { status: 400 });
  }
  if (videoUrl && rawFormat === "youtube" && !extractYouTubeVideoId(videoUrl)) {
    return NextResponse.json({ error: "رابط يوتيوب غير صالح. استخدم رابط فيديو YouTube كاملًا." }, { status: 400 });
  }
  const videoFormat = videoUrl ? (rawFormat || null) : null;

  const updated = await prisma.episode.update({
    where: { id },
    data: { videoUrl, videoFormat },
    select: { id: true, videoUrl: true, videoFormat: true },
  });

  revalidatePath(`/series/${series.slug}/season/${episode.seasonNumber}/episode/${episode.episodeNumber}`);
  revalidatePath(`/series/${series.slug}`);
  revalidatePath("/");
  return NextResponse.json({ ok: true, episode: updated });
}

export async function POST(request: Request) {
  try {
    const parsed = createSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "تحقق من بيانات الموسم والحلقات." }, { status: 400 });

    const { seriesId, seasonNumber, episodes } = parsed.data;
    const series = await prisma.series.findUnique({ where: { id: seriesId }, select: { id: true, slug: true } });
    if (!series) return NextResponse.json({ error: "المسلسل غير موجود." }, { status: 404 });

    const numbers = episodes.map((episode) => episode.episodeNumber);
    if (new Set(numbers).size !== numbers.length) {
      return NextResponse.json({ error: "توجد أرقام حلقات مكررة في الطلب." }, { status: 400 });
    }

    const result = await prisma.$transaction(async (tx) => {
      const season = await tx.season.upsert({
        where: { seriesId_seasonNumber: { seriesId, seasonNumber } },
        create: { seriesId, seasonNumber, episodeCount: episodes.length, name: seasonNumber === 0 ? "الحلقات الخاصة" : `الموسم ${seasonNumber}` },
        update: {},
        select: { id: true },
      });
      const inserted = await tx.episode.createMany({
        data: episodes.map((episode) => ({
          seasonId: season.id, seriesId, seasonNumber, episodeNumber: episode.episodeNumber,
          nameAr: episode.nameAr || null, nameEn: episode.nameEn || null,
          airDate: episode.airDate ? new Date(episode.airDate) : null,
          runtime: episode.runtime ?? null,
        })),
        skipDuplicates: true,
      });
      const count = await tx.episode.count({ where: { seasonId: season.id } });
      await tx.season.update({ where: { id: season.id }, data: { episodeCount: count } });
      return { inserted: inserted.count, total: count };
    });

    revalidatePath(`/series/${series.slug}`);
    revalidatePath("/");
    return NextResponse.json({ ok: true, inserted: result.inserted, total: result.total });
  } catch {
    return NextResponse.json({ error: "تعذر إضافة الحلقات. تحقق من البيانات وحاول مجددًا." }, { status: 500 });
  }
}
