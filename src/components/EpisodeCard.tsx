import Image from "next/image";
import Link from "next/link";
import { Calendar, Clock, Play } from "lucide-react";
import { TMDB_IMAGE } from "@/lib/constants";
import { getArabicSeriesTitle, formatShortDateAr } from "@/lib/utils";

type EpisodeItem = {
  id: number;
  seasonNumber: number;
  episodeNumber: number;
  nameAr?: string | null;
  nameEn?: string | null;
  stillPath?: string | null;
  airDate?: Date | string | null;
  season?: {
    series?: {
      slug: string;
      nameAr?: string | null;
      nameTr?: string | null;
      originalName?: string | null;
      posterPath?: string | null;
    } | null;
  } | null;
};

export function EpisodeCard({ episode }: { episode: EpisodeItem }) {
  const series = episode.season?.series;
  if (!series) return null;
  const title = getArabicSeriesTitle(series);
  const epTitle = episode.nameAr || episode.nameEn || `الحلقة ${episode.episodeNumber}`;
  const image = episode.stillPath
    ? `${TMDB_IMAGE.still}${episode.stillPath}`
    : (series.posterPath ? `${TMDB_IMAGE.poster}${series.posterPath}` : "/images/placeholder-backdrop.svg");

  return (
    <Link
      href={`/series/${series.slug}/season/${episode.seasonNumber}/episode/${episode.episodeNumber}`}
      className="group block rounded-2xl bg-brand-card border border-white/5 overflow-hidden hover:border-brand-gold/30 transition-all duration-300"
    >
      <div className="relative aspect-video overflow-hidden bg-zinc-900">
        <Image src={image} alt={`${title} - الحلقة ${episode.episodeNumber}`} fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-red/90 text-white shadow-glow">
            <Play className="h-5 w-5 fill-white mr-[-2px]" />
          </span>
        </div>
        <div className="absolute bottom-2 right-2 rounded-md bg-black/70 px-2 py-1 text-[11px] font-bold text-white border border-white/10">
          S{episode.seasonNumber} • E{episode.episodeNumber}
        </div>
      </div>
      <div className="p-3">
        <p className="text-xs text-brand-gold font-semibold line-clamp-1">{title}</p>
        <h3 className="mt-1 text-sm font-bold text-white line-clamp-1 group-hover:text-brand-gold transition-colors">{epTitle}</h3>
        <div className="mt-2 flex items-center gap-2 text-[11px] text-zinc-400">
          <Calendar className="h-3.5 w-3.5" />
          <span>{formatShortDateAr(episode.airDate)}</span>
        </div>
      </div>
    </Link>
  );
}
