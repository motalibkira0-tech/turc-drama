import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function GET() {
  const keys = ["site_name", "site_tagline", "featured_series_limit", "announcement"];
  const rows = await prisma.siteSetting.findMany({ where: { key: { in: keys } } });
  const map: Record<string, string> = {};
  for (const r of rows) map[r.key] = r.value;
  return NextResponse.json({ settings: map });
}

export async function POST(request: Request) {
  const body = await request.json();
  const allowed = ["site_name", "site_tagline", "featured_series_limit", "announcement"];
  for (const key of allowed) {
    if (key in body) {
      await prisma.siteSetting.upsert({
        where: { key },
        create: { key, value: String(body[key] ?? "") },
        update: { value: String(body[key] ?? "") },
      });
    }
  }
  revalidatePath("/");
  return NextResponse.json({ ok: true });
}
