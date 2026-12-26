import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Calendar, Clock, ChevronRight, ChevronLeft, PlayCircle, Search } from "lucide-react";
import { getEpisode } from "@/lib/data";
import { TMDB_IMAGE, SITE_NAME } from "@/lib/constants";
import { getArabicSeriesTitle, formatDateAr } from "@/lib/utils";
import { ShareButtons } from "@/components/ShareButtons";
import { EpisodePlayer } from "@/components/EpisodePlayer";
import { AdsterraNativeBanner } from "@/components/AdsterraNativeBanner";

export const revalidate = 1800;

type Props = { params: Promise<{ slug: string; seasonNumber: string; episodeNumber: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await params;
  const seasonNumber = Number(p.seasonNumber);
  const episodeNumber = Number(p.episodeNumber);
  const data = await getEpisode(p.slug, seasonNumber, episodeNumber);
  if (!data) return { title: "الحلقة غير موجودة" };
  const seriesTitle = getArabicSeriesTitle(data.series);
  const title = `${seriesTitle} - الموسم ${seasonNumber} الحلقة ${episodeNumber}`;
  const description = (data.episode.overviewAr || `تفاصيل الحلقة ${episodeNumber} من الموسم ${seasonNumber} لمسلسل ${seriesTitle}.`).slice(0, 160);
  const image = data.episode.stillPath ? `${TMDB_IMAGE.still}${data.episode.stillPath}` : data.series.backdropPath ? `${TMDB_IMAGE.backdrop}${data.series.backdropPath}` : undefined;
  return {
    title,
    description,
    alternates: { canonical: `/series/${data.series.slug}/season/${seasonNumber}/episode/${episodeNumber}` },
    openGraph: { title: `${title} | ${SITE_NAME}`, description, url: `/series/${data.series.slug}/season/${seasonNumber}/episode/${episodeNumber}`, images: image ? [{ url: image }] : undefined, type: "video.episode" },
  };
}

export default async function EpisodePage({ params }: Props) {
  const p = await params;
  const seasonNumber = Number(p.seasonNumber);
  const episodeNumber = Number(p.episodeNumber);
  if (!Number.isFinite(seasonNumber) || !Number.isFinite(episodeNumber)) notFound();

  const data = await getEpisode(p.slug, seasonNumber, episodeNumber);
  if (!data) notFound();
  const { series, episode, prev, next } = data;
  const seriesTitle = getArabicSeriesTitle(series);
  const title = episode.nameAr || episode.nameEn || episode.nameTr || `الحلقة ${episodeNumber}`;
  const overview = episode.overviewAr?.trim() || null;
  const image = episode.stillPath ? `${TMDB_IMAGE.still}${episode.stillPath}` : series.backdropPath ? `${TMDB_IMAGE.backdrop}${series.backdropPath}` : "/images/placeholder-backdrop.svg";
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const pageUrl = `${siteUrl}/series/${series.slug}/season/${seasonNumber}/episode/${episodeNumber}`;

  // External official-source search (TMDB does not provide episode streaming links).
  const seriesSearchName = series.nameTr || series.originalName || seriesTitle;
  const watchQuery = `${seriesSearchName} ${seasonNumber}. Sezon ${episodeNumber}. Bölüm`;
  const webSearchUrl = `https://www.google.com/search?q=${encodeURIComponent(`${watchQuery} izle`)}`;
  const hasVideo = Boolean(episode.videoUrl);
  const isYouTubeVideo =
    hasVideo && (episode.videoFormat === "youtube" || /(?:youtube\.com|youtu\.be)/i.test(episode.videoUrl || ""));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TVEpisode",
    name: title,
    episodeNumber,
    seasonNumber,
    partOfSeries: { "@type": "TVSeries", name: seriesTitle, url: `${siteUrl}/series/${series.slug}` },
    image: episode.stillPath ? `${TMDB_IMAGE.still}${episode.stillPath}` : undefined,
    datePublished: episode.airDate ? new Date(episode.airDate).toISOString().slice(0, 10) : undefined,
    description: overview,
  };

  return (
    <div className="container-shell py-8 md:py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="mb-6 flex flex-wrap items-center gap-2 text-sm text-zinc-400">
        <Link href="/" className="hover:text-brand-gold">الرئيسية</Link>
        <span>/</span>
        <Link href={`/series/${series.slug}`} className="hover:text-brand-gold">{seriesTitle}</Link>
        <span>/</span>
        <span className="text-zinc-200">الموسم {seasonNumber} - الحلقة {episodeNumber}</span>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <div className="relative aspect-video overflow-hidden rounded-2xl border border-white/10 bg-black">
            {hasVideo && episode.videoUrl ? (
              <EpisodePlayer
                src={episode.videoUrl}
                format={episode.videoFormat}
                poster={image}
                title={`${seriesTitle} - الموسم ${seasonNumber} الحلقة ${episodeNumber}`}
              />
            ) : (
              <>
                <Image src={image} alt={title} fill priority sizes="(max-width:1024px) 100vw, 60vw" className="object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                <div className="absolute bottom-4 left-4 rounded-full border border-white/20 bg-black/75 px-4 py-2 text-sm font-semibold text-white">
                  لا يتوفر رابط تشغيل لهذه الحلقة حاليًا
                </div>
              </>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3">
            {prev ? (
              <Link href={`/series/${series.slug}/season/${prev.seasonNumber}/episode/${prev.episodeNumber}`} className="btn-outline !py-2">
                <ChevronRight className="h-4 w-4" />
                الحلقة السابقة
              </Link>
            ) : <span className="text-xs text-zinc-500">بداية المسلسل</span>}
            <Link href={`/series/${series.slug}`} className="text-sm font-semibold text-brand-gold transition hover:text-white">
              جميع المواسم والحلقات
            </Link>
            {next ? (
              <Link href={`/series/${series.slug}/season/${next.seasonNumber}/episode/${next.episodeNumber}`} className="btn-primary !py-2">
                الحلقة التالية
                <ChevronLeft className="h-4 w-4" />
              </Link>
            ) : <span className="text-xs text-zinc-500">نهاية الحلقات المتاحة</span>}
          </div>

          <div className="mt-6">
            <p className="text-brand-gold font-semibold mb-2">{seriesTitle}</p>
            <h1 className="text-2xl md:text-4xl font-extrabold text-white">الموسم {seasonNumber} • الحلقة {episodeNumber}</h1>
            <p className="mt-2 text-lg text-zinc-300">{title}</p>

            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-zinc-300">
              <span className="inline-flex items-center gap-2"><Calendar className="h-4 w-4 text-brand-gold" /> {formatDateAr(episode.airDate)}</span>
              {episode.runtime ? <span className="inline-flex items-center gap-2"><Clock className="h-4 w-4 text-brand-gold" /> {episode.runtime} دقيقة</span> : null}
            </div>

            {hasVideo ? (
              <>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300">
                    <PlayCircle className="h-4 w-4" /> الحلقة متاحة للمشاهدة
                  </span>
                  <a href={webSearchUrl} target="_blank" rel="noopener noreferrer" className="btn-outline !py-2 text-xs">
                    <Search className="h-4 w-4" />
                    البحث عن مصادر رسمية أخرى
                  </a>
                </div>
                <p className="mt-3 text-xs text-zinc-500">
                  {isYouTubeVideo
                    ? "الفيديو مضمّن من قناة YouTube الرسمية المضافة من إدارة الموقع. إذا لم يبدأ التشغيل فقد يكون الفيديو غير متاح في بلدك أو أُزيل من القناة."
                    : "يُشغّل الفيديو من المصدر المضاف من إدارة الموقع. إذا لم يبدأ التشغيل فقد يكون المصدر غير متاح مؤقتًا أو لا يسمح بالتشغيل من مواقع أخرى."}
                </p>
              </>
            ) : (
              <>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <span className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
                    لا يتوفر رابط تشغيل مباشر لهذه الحلقة حاليًا. لن يتم تحويلك إلى YouTube.
                  </span>
                  <a href={webSearchUrl} target="_blank" rel="noopener noreferrer" className="btn-outline">
                    <Search className="h-4 w-4" />
                    بحث عن المنصات الرسمية
                  </a>
                </div>
                <p className="mt-3 text-xs text-zinc-500">يمكنك البحث عن الحلقة في المنصات الرسمية، أو العودة لاحقًا بعد إضافة رابط تشغيل من إدارة الموقع.</p>
              </>
            )}

            <div className="mt-6 card-surface p-5">
              <h2 className="text-lg font-bold text-white mb-3">ملخص الحلقة بالعربية</h2>
              {overview ? (
                <p dir="rtl" lang="ar" className="text-zinc-300 leading-8">{overview}</p>
              ) : (
                <p dir="rtl" lang="ar" className="text-sm text-zinc-400 leading-8">لا يتوفر ملخص عربي لهذه الحلقة من المصدر حاليًا. سنعرضه هنا عند توفره، ولن نستبدله بملخص بلغة أخرى.</p>
              )}
              <p className="mt-4 text-xs text-zinc-500">* المعلومات تُعرض لأغراض التعريف والمتابعة فقط. عند توفر رابط فيديو من مصدر رسمي مضاف من إدارة الموقع سيظهر المشغل داخل الصفحة، وإلا ستظهر رسالة بعدم توفر رابط التشغيل.</p>
            </div>

            {episode.trailerKey && (
              <div className="mt-5">
                <h2 className="mb-3 text-sm font-bold text-white">إعلان الحلقة</h2>
                <div className="aspect-video max-w-2xl overflow-hidden rounded-xl border border-white/10 bg-black">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(episode.trailerKey)}`}
                    title={`إعلان ${seriesTitle} - الحلقة ${episodeNumber}`}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                </div>
              </div>
            )}

          </div>
        </div>

        <aside className="space-y-5">
          <div className="card-surface p-5">
            <h3 className="font-bold text-white mb-3">عن المسلسل</h3>
            <Link href={`/series/${series.slug}`} className="group flex items-center gap-4">
              <div className="relative h-24 w-16 overflow-hidden rounded-lg bg-zinc-900 shrink-0">
                {series.posterPath ? <Image src={`${TMDB_IMAGE.poster}${series.posterPath}`} alt={seriesTitle} fill className="object-cover" /> : null}
              </div>
              <div>
                <p className="font-bold text-white group-hover:text-brand-gold transition">{seriesTitle}</p>
                <p className="text-xs text-zinc-400 mt-1">العودة إلى صفحة المسلسل</p>
              </div>
            </Link>
          </div>

          <div className="card-surface p-5">
            <h3 className="font-bold text-white mb-3">مشاركة الحلقة</h3>
            <ShareButtons url={pageUrl} title={`${seriesTitle} - الموسم ${seasonNumber} الحلقة ${episodeNumber}`} />
          </div>

          <div className="card-surface p-5 border-brand-gold/20">
            <h3 className="font-bold text-brand-gold mb-2">ملاحظة</h3>
            <p className="text-sm text-zinc-400 leading-7">الموقع يعرض معلومات الحلقات والمواعيد من مصادر عامة (TMDB) ولا يستضيف محتوى بث محمي بحقوق النشر.</p>
          </div>
        </aside>
      </div>

      <AdsterraNativeBanner />
    </div>
  );
}
