import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { syncTurkishSeriesCatalog, syncRecentEpisodes, syncRatingsAndPopularity } from "@/lib/sync";
import { revalidatePath } from "next/cache";

export const runtime = "nodejs";
export const maxDuration = 300;

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const type = body?.type || "series";
    let result: any;
    if (type === "episodes") result = await syncRecentEpisodes();
    else if (type === "ratings") result = await syncRatingsAndPopularity();
    else result = await syncTurkishSeriesCatalog(3);

    revalidatePath("/");
    revalidatePath("/search");
    revalidatePath("/schedule");
    revalidatePath("/sitemap.xml");
    return NextResponse.json({ ok: true, type, result });
  } catch (e) {
    return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : "Sync failed" }, { status: 500 });
  }
}

export async function GET() {
  const logs = await prisma.syncLog.findMany({ orderBy: { createdAt: "desc" }, take: 30 });
  return NextResponse.json({ items: logs });
}
