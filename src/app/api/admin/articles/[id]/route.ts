import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const article = await prisma.article.findUnique({ where: { id: Number(id) }, include: { series: true } });
  if (!article) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ item: article });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const articleId = Number(id);
  const existing = await prisma.article.findUnique({ where: { id: articleId } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const data: any = {};
  for (const k of ["title", "excerpt", "content", "coverImage", "status", "type", "isFeatured"]) {
    if (k in body) data[k] = body[k];
  }
  if ("seriesId" in body) data.seriesId = body.seriesId ? Number(body.seriesId) : null;
  if (body?.status === "PUBLISHED" && !existing.publishedAt) data.publishedAt = new Date();
  if (body?.status === "DRAFT") data.publishedAt = null;

  const article = await prisma.article.update({ where: { id: articleId }, data });
  revalidatePath("/articles");
  revalidatePath(`/articles/${article.slug}`);
  revalidatePath("/");
  return NextResponse.json({ ok: true, article });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const article = await prisma.article.delete({ where: { id: Number(id) } });
  revalidatePath("/articles");
  revalidatePath(`/articles/${article.slug}`);
  return NextResponse.json({ ok: true });
}
