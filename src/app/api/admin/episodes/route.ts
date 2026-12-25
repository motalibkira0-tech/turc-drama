import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { extractYouTubeVideoId } from "@/lib/youtube";

const ALLOWED_FORMATS = new Set(["", "mp4", "hls", "youtube"]);

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const seriesId = Number(searchParams.get("seriesId"));
  if (!seriesId) {
    return NextResponse.json({ error: "Missing seriesId" }, { status: 400 });
  }

  const series = await prisma.series.findUnique({
    where: { id: seriesId },
    select: { id: true, slug: true, nameAr: true, nameTr: true, originalName: true },
  });
  if (!series) {
    return NextResponse.json({ error: "المسلسل غير موجود" }, { status: 404 });
  }

  const episodes = await prisma.episode.findMany({
    where: { seriesId },
    orderBy: [{ seasonNumber: "asc" }, { episodeNumber: "asc" }],
    select: {
      id: true,
      seasonNumber: true,
      episodeNumber: true,
      nameAr: true,
      nameEn: true,
      airDate: true,
      runtime: true,
      videoUrl: true,
      videoFormat: true,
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
    select: {
      id: true,
      seasonNumber: true,
      episodeNumber: true,
      seriesId: true,
    },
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
    if (rawUrl.length > 4000) {
      return NextResponse.json({ error: "رابط الفيديو طويل جدًا" }, { status: 400 });
    }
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

  const slug = series.slug;
  revalidatePath(`/series/${slug}/season/${episode.seasonNumber}/episode/${episode.episodeNumber}`);
  revalidatePath(`/series/${slug}`);
  revalidatePath("/");

  return NextResponse.json({ ok: true, episode: updated });
}
