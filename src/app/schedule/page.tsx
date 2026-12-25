import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getSchedule } from "@/lib/data";
import { getArabicSeriesTitle, formatDateAr } from "@/lib/utils";
import { TMDB_IMAGE } from "@/lib/constants";
import { CalendarDays, Clock } from "lucide-react";

export const metadata: Metadata = {
  title: "جدول عرض المسلسلات التركية",
  description: "جدول مواعيد عرض الحلقات القادمة للمسلسلات التركية خلال الأيام المقبلة.",
  alternates: { canonical: "/schedule" },
};

export const revalidate = 1800;

export default async function SchedulePage() {
  const episodes = await getSchedule();

  // group by date
  const groups = new Map<string, typeof episodes>();
  for (const ep of episodes) {
    const key = ep.airDate ? new Date(ep.airDate).toISOString().slice(0, 10) : "unknown";
    const arr = groups.get(key) || [];
    arr.push(ep);
    groups.set(key, arr);
  }

  return (
    <div className="container-shell py-8 md:py-12">
      <div className="mb-8">
        <p className="text-brand-gold font-semibold mb-2">مواعيد العرض</p>
        <h1 className="text-3xl md:text-4xl font-extrabold text-white">جدول عرض الحلقات الأسبوعي</h1>
        <p className="mt-2 text-zinc-400 max-w-2xl">الحلقات القادمة خلال الأيام المقبلة حسب البيانات المتاحة من TMDB. قد تتغير المواعيد حسب القنوات والمنصات.</p>
      </div>

      {episodes.length === 0 ? (
        <div className="card-surface p-8 text-center">
          <CalendarDays className="h-10 w-10 text-brand-gold mx-auto mb-3" />
          <h2 className="text-xl font-bold text-white">لا توجد مواعيد قادمة مسجلة حاليًا</h2>
          <p className="text-zinc-400 mt-2">ستظهر المواعيد هنا تلقائيًا عند توفرها في بيانات TMDB وبعد المزامنة.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {Array.from(groups.entries()).map(([date, items]) => (
            <section key={date}>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-px flex-1 bg-white/10" />
                <h2 className="text-lg font-bold text-brand-gold px-3">{formatDateAr(date)}</h2>
                <div className="h-px flex-1 bg-white/10" />
              </div>
              <div className="grid gap-4">
                {items.map((ep: any) => {
                  const series = ep.season.series;
                  const title = getArabicSeriesTitle(series);
                  const poster = series.posterPath ? `${TMDB_IMAGE.poster}${series.posterPath}` : "/images/placeholder-poster.svg";
                  return (
                    <Link
                      key={ep.id}
                      href={`/series/${series.slug}/season/${ep.seasonNumber}/episode/${ep.episodeNumber}`}
                      className="card-surface p-4 flex items-center gap-4 hover:border-brand-gold/30 transition"
                    >
                      <div className="relative h-24 w-16 rounded-lg overflow-hidden bg-zinc-900 shrink-0">
                        <Image src={poster} alt={title} fill className="object-cover" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-brand-gold text-xs font-semibold mb-1">{title}</p>
                        <h3 className="font-bold text-white">الموسم {ep.seasonNumber} • الحلقة {ep.episodeNumber}</h3>
                        <p className="text-sm text-zinc-400 line-clamp-1 mt-1">{ep.nameAr || ep.nameEn || "حلقة جديدة"}</p>
                      </div>
                      <div className="text-left text-xs text-zinc-400 shrink-0 hidden sm:block">
                        <div className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {ep.runtime ? `${ep.runtime} دقيقة` : "المدة غير متوفرة"}</div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
