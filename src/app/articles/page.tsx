import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getArticles } from "@/lib/data";
import { formatDateAr } from "@/lib/utils";

export const metadata: Metadata = {
  title: "أخبار وتحليلات الدراما التركية",
  description: "أخبار المسلسلات التركية، تحليلات الحلقات، وتوقعات وملخصات من فريق دراما تركية.",
  alternates: { canonical: "/articles" },
};

export const revalidate = 900;

export default async function ArticlesPage() {
  const articles = await getArticles(30);

  return (
    <div className="container-shell py-8 md:py-12">
      <div className="mb-8">
        <p className="text-brand-gold font-semibold mb-2">محتوى دراما تركية</p>
        <h1 className="text-3xl md:text-4xl font-extrabold text-white">أخبار وتحليلات</h1>
        <p className="mt-2 text-zinc-400">تحليلات الحلقات، أخبار النجوم، وملخصات الدراما التركية.</p>
      </div>

      {articles.length === 0 ? (
        <div className="card-surface p-10 text-center">
          <h2 className="text-xl font-bold text-white">لا توجد مقالات منشورة بعد</h2>
          <p className="text-zinc-400 mt-2">سيقوم فريق دراما تركية بنشر التحليلات والأخبار قريبًا.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles.map((a: any) => (
            <Link key={a.id} href={`/articles/${a.slug}`} className="group card-surface overflow-hidden hover:border-brand-gold/30 transition">
              <div className="relative aspect-video bg-zinc-900">
                {a.coverImage ? (
                  <Image src={a.coverImage} alt={a.title} fill className="object-cover group-hover:scale-105 transition duration-500" />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-brand-red/20 to-black text-brand-gold font-bold">دراما تركية</div>
                )}
              </div>
              <div className="p-5">
                <div className="flex items-center gap-2 text-xs text-zinc-400 mb-2">
                  <span className="text-brand-gold">{formatDateAr(a.publishedAt || a.createdAt)}</span>
                  {a.series && <span>• {a.series.nameAr || a.series.nameTr || a.series.originalName}</span>}
                </div>
                <h2 className="text-lg font-bold text-white line-clamp-2 group-hover:text-brand-gold transition">{a.title}</h2>
                {a.excerpt && <p className="mt-2 text-sm text-zinc-400 line-clamp-3 leading-6">{a.excerpt}</p>}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
