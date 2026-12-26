import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const schema = z.object({
  seriesId: z.number().int().positive(),
  seasonNumber: z.number().int().min(0).max(100),
  episodes: z.array(z.object({
    episodeNumber: z.number().int().positive().max(10000),
    nameAr: z.string().trim().max(300).optional().nullable(),
    nameEn: z.string().trim().max(300).optional().nullable(),
    airDate: z.string().optional().nullable(),
    runtime: z.number().int().positive().max(1000).optional().nullable(),
  })).min(1).max(200),
});

export async function POST(request: Request) {
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "تحقق من بيانات الموسم والحلقات." }, { status: 400 });
    }

    const { seriesId, seasonNumber, episodes } = parsed.data;
    const series = await prisma.series.findUnique({
      where: { id: seriesId },
      select: { id: true, slug: true },
    });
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
          seasonId: season.id,
          seriesId,
          seasonNumber,
          episodeNumber: episode.episodeNumber,
          nameAr: episode.nameAr || null,
          nameEn: episode.nameEn || null,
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
