import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const slugs: string[] = Array.isArray(body?.slugs) ? body.slugs.filter((s: unknown) => typeof s === "string").slice(0, 100) : [];
    if (slugs.length === 0) return NextResponse.json({ items: [] });
    const items = await prisma.series.findMany({
      where: { slug: { in: slugs }, isHidden: false },
      select: {
        id: true, slug: true, nameAr: true, nameTr: true, nameEn: true, originalName: true,
        posterPath: true, voteAverage: true, firstAirDate: true, status: true,
      },
    });
    const map = new Map(items.map((i) => [i.slug, i]));
    const ordered = slugs.map((s) => map.get(s)).filter(Boolean);
    return NextResponse.json({ items: ordered });
  } catch {
    return NextResponse.json({ items: [] }, { status: 400 });
  }
}
