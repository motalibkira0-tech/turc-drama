import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Calendar, Clock, Film, Tv, Globe, PlayCircle, ChevronLeft } from "lucide-react";
import { getSeriesBySlug, getSimilarSeries } from "@/lib/data";
import { TMDB_IMAGE, SITE_NAME } from "@/lib/constants";
import { getArabicSeriesTitle, getSeriesOverview, formatDateAr, getYear, seriesStatusLabel, seriesStatusColor, cn } from "@/lib/utils";
import { RatingBadge } from "@/components/RatingBadge";
import { FavoriteButton } from "@/components/FavoriteButton";
import { ShareButtons } from "@/components/ShareButtons";
import { SeriesSection } from "@/components/SeriesSection";
import { AdsterraNativeBanner } from "@/components/AdsterraNativeBanner";

export const revalidate = 1800;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const series = await getSeriesBySlug(slug);
  if (!series) return { title: "مسلسل غير موجود" };
  const title = getArabicSeriesTitle(series);
  const description = getSeriesOverview(series).slice(0, 160);
  const image = series.backdropPath ? `${TMDB_IMAGE.backdrop}${series.backdropPath}` : series.posterPath ? `${TMDB_IMAGE.posterLarge}${series.posterPath}` : undefined;
  return {
    title: `${title} - تفاصيل المسلسل`,
    description,
    alternates: { canonical: `/series/${series.slug}` },
    openGraph: { title: `${title} | ${SITE_NAME}`, description, url: `/series/${series.slug}`, images: image ? [{ url: image }] : undefined, type: "video.tv_show" },
    twitter: { card: "summary_large_image", title, description, images: image ? [image] : undefined },
  };
}

export default async function SeriesPage({ params }: Props) {
  const { slug } = await params;
  const series = await getSeriesBySlug(slug);
  if (!series || series.isHidden) notFound();

  const title = getArabicSeriesTitle(series);
  const overview = getSeriesOverview(series);
  const backdrop = series.backdropPath ? `${TMDB_IMAGE.backdropOriginal}${series.backdropPath}` : (series.posterPath ? `${TMDB_IMAGE.posterLarge}${series.posterPath}` : "/images/placeholder-backdrop.svg");
  const poster = series.posterPath ? `${TMDB_IMAGE.posterLarge}${series.posterPath}` : "/images/placeholder-poster.svg";
  const similar = await getSimilarSeries(series.id, series.genres);
  const availableEpisodes = series.seasons
    .filter((season) => season.seasonNumber >= 0)
    .flatMap((season) => season.episodes);
  const latestEpisode = availableEpisodes[availableEpisodes.length - 1] || null;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const pageUrl = `${siteUrl}/series/${series.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TVSeries",
    name: title,
    alternateName: series.originalName || series.nameTr || undefined,
    description: overview,
    image: series.posterPath ? `${TMDB_IMAGE.posterLarge}${series.posterPath}` : undefined,
    datePublished: series.firstAirDate ? new Date(series.firstAirDate).toISOString().slice(0, 10) : undefined,
    numberOfSeasons: series.numberOfSeasons || undefined,
    numberOfEpisodes: series.numberOfEpisodes || undefined,
    aggregateRating: series.voteCount > 0 ? {
      "@type": "AggregateRating",
      ratingValue: series.voteAverage.toFixed(1),
      ratingCount: series.voteCount,
      bestRating: 10,
      worstRating: 0,
    } : undefined,
    genre: series.genres,
    actor: series.cast.slice(0, 10).map((c) => ({ "@type": "Person", name: c.name })),
  };

  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0">
          <Image src={backdrop} alt={title} fill priority sizes="100vw" className="object-cover object-center opacity-35" />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-black via-brand-black/80 to-brand-black/30" />
          <div className="absolute inset-0 bg-gradient-to-l from-brand-black/60 to-transparent" />
        </div>
        <div className="relative container-shell py-10 md:py-16">
          <div className="grid gap-8 md:grid-cols-[280px_1fr] lg:grid-cols-[320px_1fr] items-start">
            <div className="mx-auto w-full max-w-[320px] md:max-w-none">
              <div className="relative aspect-[2/3] overflow-hidden rounded-2xl border border-white/10 shadow-2xl shadow-black/50">
                <Image src={poster} alt={title} fill priority sizes="(max-width:768px) 70vw, 320px" className="object-cover" />
              </div>
            </div>

            <div>
              <p className="text-brand-gold font-semibold mb-2">مسلسل تركي</p>
              <h1 className="text-3xl md:text-5xl font-extrabold text-white leading-tight">{title}</h1>
              {series.nameTr && (
                <p className="mt-2 text-lg text-zinc-300" dir="ltr">{series.nameTr}{series.originalName && series.originalName !== series.nameTr ? ` (${series.originalName})` : ""}</p>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <RatingBadge value={series.voteAverage} count={series.voteCount} />
                <span className={cn("inline-flex items-center rounded-full border px-3 py-1.5 text-sm font-semibold", seriesStatusColor(series.status))}>
                  {seriesStatusLabel(series.status)}
                </span>
                {series.firstAirDate && (
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-zinc-200">
                    <Calendar className="h-4 w-4 text-brand-gold" />
                    {getYear(series.firstAirDate)}
                  </span>
                )}
              </div>

              <p className="mt-6 text-zinc-200 leading-8 text-base md:text-lg max-w-3xl">{overview}</p>

              <div className="mt-6 flex flex-wrap gap-2">
                {series.genres.map((g) => (
                  <Link key={g} href={`/search?genre=${encodeURIComponent(g)}`} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-zinc-300 hover:border-brand-gold/40 hover:text-brand-gold transition">
                    {g}
                  </Link>
                ))}
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                {latestEpisode && (
                  <Link
                    href={`/series/${series.slug}/season/${latestEpisode.seasonNumber}/episode/${latestEpisode.episodeNumber}`}
                    className="btn-primary"
                  >
                    <PlayCircle className="h-5 w-5" />
                    {latestEpisode.videoUrl ? "شاهد أحدث حلقة" : "أحدث حلقة"}
                  </Link>
                )}
                <FavoriteButton slug={series.slug} />
              </div>

              {series.trailerKey && (
                <div className="mt-6 max-w-2xl">
                  <h2 className="mb-3 text-sm font-bold text-white">إعلان المسلسل</h2>
                  <div className="aspect-video overflow-hidden rounded-xl border border-white/10 bg-black">
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(series.trailerKey)}`}
                      title={`إعلان ${title}`}
                      className="h-full w-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      loading="lazy"
                      referrerPolicy="strict-origin-when-cross-origin"
                    />
                  </div>
                </div>
              )}

              <div className="mt-6">
                <p className="text-sm text-zinc-400 mb-2">مشاركة المسلسل:</p>
                <ShareButtons url={pageUrl} title={title} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <AdsterraNativeBanner />

      {/* Seasons & Episodes directly below the series overview */}
      {series.seasons.length > 0 && (
        <section className="container-shell py-8 md:py-10">
          {/* Seasons & Episodes */}
          {series.seasons.length > 0 && (
            <section>
              <SectionHeading title="المواسم والحلقات" />
              <div className="mt-4 space-y-4">
                {series.seasons.filter(s => s.seasonNumber >= 0).map((season) => (
                  <details key={season.id} className="group card-surface overflow-hidden" open={season.seasonNumber === series.seasons[series.seasons.length - 1]?.seasonNumber}>
                    <summary className="cursor-pointer list-none px-5 py-4 flex items-center justify-between gap-4 hover:bg-white/[0.02]">
                      <div>
                        <h3 className="font-bold text-white">{season.name || `الموسم ${season.seasonNumber}`}</h3>
                        <p className="text-xs text-zinc-400 mt-1">{season.episodeCount || season.episodes.length} حلقة {season.airDate ? `• ${getYear(season.airDate)}` : ""}</p>
                      </div>
                      <ChevronLeft className="h-5 w-5 text-zinc-400 transition group-open:-rotate-90" />
                    </summary>
                    <div className="border-t border-white/10 px-4 py-3">
                      {season.episodes.length > 0 ? (
                        <div className="flex flex-wrap gap-2" dir="ltr">
                          {season.episodes.map((ep) => (
                            <Link
                              key={ep.id}
                              href={`/series/${series.slug}/season/${ep.seasonNumber}/episode/${ep.episodeNumber}`}
                              aria-label={`مشاهدة الحلقة ${ep.episodeNumber}`}
                              title={ep.nameAr || ep.nameEn || `الحلقة ${ep.episodeNumber}`}
                              className="inline-flex h-11 min-w-11 items-center justify-center rounded-lg border border-white/10 bg-white/5 px-3 text-sm font-bold text-white transition hover:border-brand-red hover:bg-brand-red hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red"
                            >
                              {ep.episodeNumber}
                            </Link>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-zinc-400 py-3 px-2">لا توجد تفاصيل حلقات محفوظة لهذا الموسم بعد. ستظهر بعد المزامنة القادمة.</p>
                      )}
                    </div>
                  </details>
                ))}
              </div>
            </section>
          )}

        </section>
      )}

      <section className="container-shell pb-8" aria-label="رابط إعلاني">
        <div className="mx-auto max-w-5xl rounded-xl border border-white/10 bg-white/[0.02] p-4 text-center">
          <p className="mb-3 text-xs text-zinc-500">رابط إعلاني</p>
          <a
            href="https://asiafilm.org/4/c081ba972ea755c81674e83c5d54af71"
            target="_blank"
            rel="sponsored nofollow noopener noreferrer"
            className="inline-flex items-center justify-center rounded-lg border border-brand-gold/30 bg-brand-gold/10 px-5 py-3 text-sm font-bold text-brand-gold transition hover:bg-brand-gold/20"
          >
            اكتشف المزيد
          </a>
        </div>
      </section>

      {/* Info grid */}
      <section className="py-8 border-b border-white/5 bg-white/[0.02]">
        <div className="container-shell grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          <InfoItem icon={<Tv className="h-4 w-4" />} label="عدد المواسم" value={series.numberOfSeasons || "—"} />
          <InfoItem icon={<Film className="h-4 w-4" />} label="عدد الحلقات" value={series.numberOfEpisodes || "—"} />
          <InfoItem icon={<Clock className="h-4 w-4" />} label="مدة الحلقة" value={series.episodeRunTime ? `${series.episodeRunTime} دقيقة` : "غير متوفر"} />
          <InfoItem icon={<Calendar className="h-4 w-4" />} label="تاريخ البداية" value={formatDateAr(series.firstAirDate)} />
          <InfoItem icon={<Calendar className="h-4 w-4" />} label="آخر عرض" value={formatDateAr(series.lastAirDate)} />
          <InfoItem icon={<Globe className="h-4 w-4" />} label="البلد" value={series.originCountry?.includes("TR") ? "تركيا" : (series.originCountry?.join(", ") || "تركيا")} />
        </div>
      </section>

      <div className="container-shell py-10 space-y-12">
        {/* Next episode */}
        {series.nextEpisodeAirDate && (
          <div className="card-surface p-5 md:p-6 border-brand-gold/20">
            <h2 className="text-xl font-extrabold text-white mb-2">موعد الحلقة القادمة (معلَن)</h2>
            <p className="text-zinc-300">
              <span className="text-brand-gold font-semibold">{formatDateAr(series.nextEpisodeAirDate)}</span>
              <span className="text-zinc-500 text-sm mr-2"> — التاريخ حسب بيانات TMDB وقد يتغير.</span>
            </p>
          </div>
        )}

        {/* Cast */}
        {series.cast.length > 0 && (
          <section>
            <SectionHeading title="طاقم التمثيل" />
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {series.cast.map((c) => (
                <div key={c.id} className="card-surface flex min-w-0 items-center gap-3 overflow-hidden rounded-xl p-2.5">
                  <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-zinc-900">
                    {c.profilePath ? (
                      <Image src={`${TMDB_IMAGE.profile}${c.profilePath}`} alt={c.name} fill sizes="64px" className="object-cover object-top" />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center px-1 text-center text-[10px] text-zinc-600">لا توجد صورة</div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="line-clamp-2 text-sm font-bold leading-5 text-white">{c.name}</p>
                    {c.character && <p className="mt-1 line-clamp-2 text-xs leading-4 text-zinc-400">{c.character}</p>}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TMDB attribution */}
        <div className="rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 text-xs text-zinc-500 leading-6">
          بيانات هذا المسلسل مأخوذة من TMDB وقد تُترجم أو تُكمل يدويًا داخل الموقع. هذا الموقع يستخدم TMDB API ولكنه غير معتمد من TMDB.
        </div>
      </div>

      {similar.length > 0 && (
        <div className="border-t border-white/5 bg-white/[0.01]">
          <SeriesSection title="مسلسلات مشابهة" subtitle="قد تعجبك أيضًا" series={similar} />
        </div>
      )}
    </div>
  );
}

function InfoItem({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-white/5 bg-black/20 p-4">
      <div className="flex items-center gap-2 text-brand-gold text-xs mb-2">{icon}<span>{label}</span></div>
      <div className="font-bold text-white text-sm">{value}</div>
    </div>
  );
}

function SectionHeading({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="h-8 w-1.5 rounded-full bg-brand-red" />
      <h2 className="text-2xl font-extrabold text-white">{title}</h2>
    </div>
  );
}
