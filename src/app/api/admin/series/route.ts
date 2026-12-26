import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim();
  const items = await prisma.series.findMany({
    where: q ? {
      OR: [
        { nameAr: { contains: q, mode: "insensitive" } },
        { nameTr: { contains: q, mode: "insensitive" } },
        { originalName: { contains: q, mode: "insensitive" } },
      ]
    } : undefined,
    orderBy: [{ isPinned: "desc" }, { updatedAt: "desc" }],
    take: 50,
    select: {
      id: true, slug: true, tmdbId: true, nameAr: true, nameTr: true, originalName: true,
      status: true, voteAverage: true, popularity: true, isFeatured: true, isPinned: true, isHidden: true, isManualLock: true, lastSyncedAt: true,
    },
  });
  return NextResponse.json({ items });
}

export async function PATCH(request: Request) {
  const body = await request.json();
  const id = Number(body?.id);
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const data: any = {};
  const allowed = ["nameAr", "customOverviewAr", "isFeatured", "isPinned", "isHidden", "isManualLock"];
  for (const k of allowed) {
    if (k in body) data[k] = body[k];
  }

  const item = await prisma.series.update({ where: { id }, data });
  revalidatePath("/");
  revalidatePath(`/series/${item.slug}`);
  revalidatePath("/search");
  return NextResponse.json({ ok: true, item });
}
