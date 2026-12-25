import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import { TMDB_IMAGE } from "@/lib/constants";
import { getArabicSeriesTitle, formatRating, getYear } from "@/lib/utils";

type SeriesCardProps = {
  series: {
    slug: string;
    nameAr?: string | null;
    nameTr?: string | null;
    nameEn?: string | null;
    originalName?: string | null;
    posterPath?: string | null;
    voteAverage?: number | null;
    firstAirDate?: Date | string | null;
    status?: string | null;
  };
  size?: "sm" | "md";
};

export function SeriesCard({ series, size = "md" }: SeriesCardProps) {
  const title = getArabicSeriesTitle(series);
  const poster = series.posterPath ? `${TMDB_IMAGE.poster}${series.posterPath}` : "/images/placeholder-poster.svg";
  const year = getYear(series.firstAirDate);

  return (
    <Link
      href={`/series/${series.slug}`}
      className="group block rounded-2xl bg-brand-card border border-white/5 overflow-hidden hover:border-brand-gold/30 hover:-translate-y-1 transition-all duration-300 hover:shadow-glow"
    >
      <div className="relative aspect-[2/3] overflow-hidden bg-zinc-900">
        <Image
          src={poster}
          alt={title}
          fill
          sizes={size === "sm" ? "(max-width: 768px) 40vw, 180px" : "(max-width: 768px) 45vw, (max-width: 1200px) 22vw, 220px"}
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-80" />
        <div className="absolute top-2 left-2 flex items-center gap-1 rounded-md bg-black/70 px-2 py-1 text-xs font-bold text-brand-gold backdrop-blur">
          <Star className="h-3.5 w-3.5 fill-brand-gold" />
          <span>{formatRating(series.voteAverage)}</span>
        </div>
        {year !== "—" && (
          <div className="absolute top-2 right-2 rounded-md bg-brand-red/90 px-2 py-1 text-[11px] font-bold text-white">
            {year}
          </div>
        )}
      </div>
      <div className="p-3">
        <h3 className="font-bold text-sm md:text-[15px] text-white line-clamp-2 group-hover:text-brand-gold transition-colors min-h-[2.5rem]">
          {title}
        </h3>
        {series.nameTr && series.nameAr && series.nameTr !== series.nameAr && (
          <p className="mt-1 text-xs text-zinc-500 line-clamp-1" dir="ltr">{series.nameTr}</p>
        )}
      </div>
    </Link>
  );
}
