import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { buildArticleSlug } from "@/lib/utils";
import { revalidatePath } from "next/cache";

export async function GET() {
  const items = await prisma.article.findMany({
    orderBy: { updatedAt: "desc" },
    take: 100,
    include: { series: { select: { nameAr: true, nameTr: true, originalName: true } } },
  });
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const body = await request.json();
  const title = String(body?.title || "").trim();
  if (!title) return NextResponse.json({ error: "العنوان مطلوب" }, { status: 400 });
  const slug = buildArticleSlug(title);
  const article = await prisma.article.create({
    data: {
      title,
      slug,
      excerpt: body?.excerpt || null,
      content: body?.content || "<p></p>",
      coverImage: body?.coverImage || null,
      status: body?.status === "PUBLISHED" ? "PUBLISHED" : "DRAFT",
      type: body?.type || "news",
      seriesId: body?.seriesId ? Number(body.seriesId) : null,
      isFeatured: !!body?.isFeatured,
      publishedAt: body?.status === "PUBLISHED" ? new Date() : null,
    },
  });
  revalidatePath("/articles");
  return NextResponse.json({ ok: true, article });
}
