import { NextResponse } from "next/server";
import { searchSeries, getDistinctGenres, getDistinctYears } from "@/lib/data";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || "";
  const mode = searchParams.get("mode");

  if (mode === "suggest") {
    const result = await searchSeries({ q, page: "1", sort: "popularity" });
    return NextResponse.json({
      items: result.items.slice(0, 8).map((s) => ({
        slug: s.slug,
        nameAr: s.nameAr,
        nameTr: s.nameTr,
        originalName: s.originalName,
        posterPath: s.posterPath,
        year: s.firstAirDate ? new Date(s.firstAirDate).getFullYear() : null,
      })),
    });
  }

  const result = await searchSeries({
    q,
    year: searchParams.get("year") || undefined,
    genre: searchParams.get("genre") || undefined,
    status: searchParams.get("status") || undefined,
    minRating: searchParams.get("minRating") || undefined,
    sort: searchParams.get("sort") || undefined,
    page: searchParams.get("page") || "1",
  });
  return NextResponse.json(result);
}
