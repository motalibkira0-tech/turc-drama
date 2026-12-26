import { getHomeData, getArticles } from "@/lib/data";
import { HeroSlider } from "@/components/HeroSlider";
import { AdsterraNativeBanner } from "@/components/AdsterraNativeBanner";
import { SeriesSection } from "@/components/SeriesSection";
import { EpisodeCard } from "@/components/EpisodeCard";
import Link from "next/link";
import Image from "next/image";
import { formatDateAr, getArabicSeriesTitle, getYear } from "@/lib/utils";
import { TMDB_IMAGE } from "@/lib/constants";
import { Calendar, ArrowLeft } from "lucide-react";

export const revalidate = 1800; // 30 min ISR

export default async function HomePage() {
  const [data, articles] = await Promise.all([getHomeData(), getArticles(4)]);

  return (
    <div>
      <HeroSlider items={data.featured} />

      {data.latestEpisodes.length > 0 && (
        <section id="latest-episodes" className="scroll-mt-20 py-10 md:py-14 bg-white/[0.02] border-y border-white/5">
          <div className="container-shell">
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <div className="flex items-center gap-3">
                  <span className="h-8 w-1.5 rounded-full bg-brand-gold" />
                  <h2 className="section-title">أحدث الحلقات</h2>
                </div>
                <p className="section-subtitle mr-5">أحدث الحلقات التي أضيفت إلى الموقع</p>
              </div>
              <Link href="/schedule" className="hidden sm:inline-flex items-center gap-1 text-sm font-semibold text-brand-gold hover:text-brand-goldLight transition">
                جدول العرض <ArrowLeft className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
              {data.latestEpisodes.slice(0, 8).map((ep: any) => (
                <EpisodeCard key={ep.id} episode={ep} />
              ))}
            </div>
          </div>
        </section>
      )}

      <AdsterraNativeBanner />

      <div id="latest">
        <SeriesSection
          title="أحدث المسلسلات التركية"
          subtitle="آخر الإضافات والتحديثات من الدراما التركية"
          href="/search?sort=latest"
          series={data.latest}
        />
      </div>

      <SeriesSection
        title="يُعرض الآن"
        subtitle="مسلسلات تركية تُعرض حالياً أو مستمرة"
        href="/search?status=RETURNING&sort=popularity"
        series={data.airing}
      />

            <SeriesSection
        title="الأكثر مشاهدة"
        subtitle="المسلسلات التركية الأكثر شعبية حالياً"
        href="/search?sort=popularity"
        series={data.popular}
      />

      <SeriesSection
        title="الأعلى تقييماً"
        subtitle="أفضل المسلسلات التركية حسب تقييمات TMDB"
        href="/search?sort=rating"
        series={data.topRated}
      />

      <SeriesSection
        title="قادمة قريباً"
        subtitle="مسلسلات جديدة قيد الإنتاج أو لم تُعرض بعد"
        href="/search?status=IN_PRODUCTION"
        series={data.upcoming}
      />

      {data.cityFar.length > 0 && (
        <section className="py-10 md:py-14">
          <div className="container-shell">
            <div className="relative overflow-hidden rounded-3xl border border-brand-gold/20 bg-gradient-to-l from-brand-red/15 via-brand-card to-black p-6 md:p-10">
              <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-brand-red/20 blur-3xl" />
              <div className="absolute -right-10 -bottom-10 h-40 w-40 rounded-full bg-brand-gold/10 blur-3xl" />
              <div className="relative grid gap-6 md:grid-cols-2 items-center">
                <div>
                  <p className="text-brand-gold font-semibold mb-2">قسم خاص</p>
                  <h2 className="text-3xl md:text-4xl font-extrabold text-white">مسلسل المدينة البعيدة</h2>
                  <p className="mt-3 text-zinc-300 leading-7 max-w-xl">
                    تابع كل ما يخص مسلسل &quot;المدينة البعيدة&quot; (Uzak Şehir): الحلقات، الممثلين، والمعلومات المحدثة تلقائياً من TMDB.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <Link href={`/series/${data.cityFar[0].slug}`} className="btn-primary">عرض المسلسل</Link>
                    <Link href="/search?q=Uzak" className="btn-outline">نتائج مرتبطة</Link>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {data.cityFar.slice(0, 3).map((s: any) => {
                    const title = getArabicSeriesTitle(s);
                    const poster = s.posterPath ? `${TMDB_IMAGE.poster}${s.posterPath}` : "/images/placeholder-poster.svg";
                    return (
                      <Link key={s.id} href={`/series/${s.slug}`} className="group rounded-xl overflow-hidden border border-white/10 bg-black/30 hover:border-brand-gold/30 transition">
                        <div className="relative aspect-[2/3]">
                          <Image src={poster} alt={title} fill className="object-cover group-hover:scale-105 transition duration-500" />
                        </div>
                        <div className="p-2">
                          <p className="text-xs font-bold text-white line-clamp-2">{title}</p>
                          <p className="text-[11px] text-zinc-400 mt-1">{getYear(s.firstAirDate)}</p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <SeriesSection
        title="مسلسلات مكتملة"
        subtitle="أعمال تركية انتهى عرضها ويمكنك استكشافها الآن"
        href="/search?status=ENDED&sort=latest"
        series={data.ended}
      />

      {articles.length > 0 && (
        <section className="py-10 md:py-14 bg-white/[0.02] border-t border-white/5">
          <div className="container-shell">
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <div className="flex items-center gap-3">
                  <span className="h-8 w-1.5 rounded-full bg-brand-red" />
                  <h2 className="section-title">أخبار وتحليلات</h2>
                </div>
                <p className="section-subtitle mr-5">مقالات يضيفها مدير الموقع</p>
              </div>
              <Link href="/articles" className="hidden sm:inline-flex items-center gap-1 text-sm font-semibold text-brand-gold hover:text-brand-goldLight transition">
                كل المقالات <ArrowLeft className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {articles.map((a: any) => (
                <Link key={a.id} href={`/articles/${a.slug}`} className="group card-surface overflow-hidden hover:border-brand-gold/30 transition">
                  <div className="relative aspect-video bg-zinc-900">
                    {a.coverImage ? (
                      <Image src={a.coverImage} alt={a.title} fill className="object-cover group-hover:scale-105 transition duration-500" />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-brand-red/20 to-black text-brand-gold font-bold">دراما تركية</div>
                    )}
                  </div>
                  <div className="p-4">
                    <p className="text-[11px] text-brand-gold mb-2">{formatDateAr(a.publishedAt || a.createdAt)}</p>
                    <h3 className="font-bold text-white line-clamp-2 group-hover:text-brand-gold transition-colors">{a.title}</h3>
                    {a.excerpt && <p className="mt-2 text-sm text-zinc-400 line-clamp-2">{a.excerpt}</p>}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="py-10">
        <div className="container-shell">
          <div className="rounded-2xl border border-white/10 bg-brand-card/50 px-5 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3 text-sm">
            <p className="text-zinc-300">
              <span className="text-brand-gold font-semibold">تحديث تلقائي:</span> يتم جلب بيانات المسلسلات من TMDB بشكل دوري (المسلسلات كل 6 ساعات، الحلقات كل 3 ساعات، التقييمات يومياً).
            </p>
            <p className="text-zinc-500 flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              آخر تحديث ناجح: {data.lastSync?.finishedAt ? formatDateAr(data.lastSync.finishedAt) : "لم يتم بعد (شغّل أول مزامنة)"}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
