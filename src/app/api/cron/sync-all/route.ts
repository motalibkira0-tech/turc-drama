import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isCronAuthorized } from "@/lib/auth";
import { syncTurkishSeriesCatalog, syncRecentEpisodes, syncRatingsAndPopularity } from "@/lib/sync";

export const runtime = "nodejs";
export const maxDuration = 300;

export async function GET(request: Request) {
  if (!isCronAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const series = await syncTurkishSeriesCatalog(4);
    const episodes = await syncRecentEpisodes();
    const ratings = await syncRatingsAndPopularity();
    revalidatePath("/");
    revalidatePath("/search");
    revalidatePath("/schedule");
    revalidatePath("/sitemap.xml");
    return NextResponse.json({ ok: true, type: "full", result: { series, episodes, ratings } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Sync failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
