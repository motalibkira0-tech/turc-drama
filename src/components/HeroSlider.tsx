"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Play, Star, Info } from "lucide-react";
import { TMDB_IMAGE } from "@/lib/constants";
import { getArabicSeriesTitle, getSeriesOverview, formatRating, getYear } from "@/lib/utils";

type HeroSeries = {
  slug: string;
  nameAr?: string | null;
  nameTr?: string | null;
  nameEn?: string | null;
  originalName?: string | null;
  overviewAr?: string | null;
  overviewEn?: string | null;
  overviewTr?: string | null;
  customOverviewAr?: string | null;
  backdropPath?: string | null;
  posterPath?: string | null;
  voteAverage?: number | null;
  firstAirDate?: Date | string | null;
};

export function HeroSlider({ items }: { items: HeroSeries[] }) {
  const [index, setIndex] = useState(0);
  const safeItems = items.filter((i) => i.backdropPath || i.posterPath).slice(0, 6);

  useEffect(() => {
    if (safeItems.length <= 1) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % safeItems.length), 6000);
    return () => clearInterval(t);
  }, [safeItems.length]);

  if (safeItems.length === 0) {
    return (
      <section className="relative h-[60vh] min-h-[420px] bg-gradient-to-b from-brand-red/20 to-brand-black flex items-center">
        <div className="container-shell">
          <p className="text-brand-gold font-semibold mb-2">دراما تركية | Turc Drama</p>
          <h1 className="text-4xl md:text-6xl font-extrabold text-white">عالم المسلسلات التركية بين يديك</h1>
          <p className="mt-4 text-zinc-300 max-w-2xl">اكتشف أحدث المسلسلات التركية، مواعيد العرض، الحلقات، والممثلين في مكان واحد.</p>
          <div className="mt-6 flex gap-3">
            <Link href="/search" className="btn-primary">تصفح المسلسلات</Link>
            <Link href="/admin/sync" className="btn-outline">تشغيل المزامنة</Link>
          </div>
        </div>
      </section>
    );
  }

  const current = safeItems[index];
  const title = getArabicSeriesTitle(current);
  const overview = getSeriesOverview(current);
  const backdrop = current.backdropPath ? `${TMDB_IMAGE.backdropOriginal}${current.backdropPath}` : (current.posterPath ? `${TMDB_IMAGE.posterLarge}${current.posterPath}` : "/images/placeholder-backdrop.svg");

  return (
    <section className="relative h-[72vh] min-h-[520px] max-h-[760px] overflow-hidden bg-black">
      <div key={current.slug} className="absolute inset-0 hero-slide">
        <Image src={backdrop} alt={title} fill priority sizes="100vw" className="object-cover object-center" />
        <div className="absolute inset-0 bg-hero-gradient" />
        <div className="absolute inset-0 bg-gradient-to-l from-black/75 via-black/20 to-transparent" />
      </div>

      <div className="relative container-shell h-full flex items-end pb-14 md:pb-20">
        <div className="max-w-2xl">
          <p className="inline-flex items-center rounded-full border border-brand-gold/30 bg-black/30 px-3 py-1 text-xs font-semibold text-brand-gold backdrop-blur mb-4">
            دراما تركية | Turc Drama
          </p>
          <h1 className="text-3xl sm:text-4xl md:text-6xl font-extrabold leading-tight text-white drop-shadow-lg">
            {title}
          </h1>
          {current.nameTr && current.nameAr && current.nameTr !== current.nameAr && (
            <p className="mt-2 text-base md:text-lg text-zinc-300" dir="ltr">{current.nameTr}</p>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
            <span className="inline-flex items-center gap-1 rounded-md bg-black/50 px-2.5 py-1 text-brand-gold font-bold border border-white/10">
              <Star className="h-4 w-4 fill-brand-gold" />
              {formatRating(current.voteAverage)}
            </span>
            <span className="text-zinc-200">{getYear(current.firstAirDate)}</span>
            <span className="text-zinc-400">•</span>
            <span className="text-zinc-300">مسلسل تركي</span>
          </div>
          <p className="mt-4 text-sm md:text-base leading-7 text-zinc-200/90 line-clamp-3 max-w-xl">
            {overview}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link href={`/series/${current.slug}`} className="btn-primary">
              <Play className="h-4 w-4 fill-white" />
              عرض التفاصيل
            </Link>
            <Link href="/search" className="btn-outline">
              <Info className="h-4 w-4" />
              تصفح المسلسلات
            </Link>
          </div>

          <div className="mt-8 flex items-center gap-2">
            {safeItems.map((_, i) => (
              <button
                key={i}
                aria-label={`الشريحة ${i + 1}`}
                onClick={() => setIndex(i)}
                className={`h-1.5 rounded-full transition-all ${i === index ? "w-8 bg-brand-gold" : "w-3 bg-white/30 hover:bg-white/60"}`}
              />
            ))}
          </div>
        </div>
      </div>

      {safeItems.length > 1 && (
        <>
          <button
            aria-label="السابق"
            onClick={() => setIndex((i) => (i - 1 + safeItems.length) % safeItems.length)}
            className="absolute left-4 top-1/2 -translate-y-1/2 hidden md:flex h-11 w-11 items-center justify-center rounded-full bg-black/40 border border-white/10 text-white hover:bg-black/70 transition"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            aria-label="التالي"
            onClick={() => setIndex((i) => (i + 1) % safeItems.length)}
            className="absolute right-4 top-1/2 -translate-y-1/2 hidden md:flex h-11 w-11 items-center justify-center rounded-full bg-black/40 border border-white/10 text-white hover:bg-black/70 transition"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}
    </section>
  );
}
