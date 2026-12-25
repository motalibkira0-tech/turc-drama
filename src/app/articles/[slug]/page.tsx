import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { getArticleBySlug } from "@/lib/data";
import { formatDateAr } from "@/lib/utils";
import { SITE_NAME } from "@/lib/constants";
import { ShareButtons } from "@/components/ShareButtons";

export const revalidate = 900;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article || article.status !== "PUBLISHED") return { title: "مقال غير موجود" };
  return {
    title: article.title,
    description: article.excerpt || article.title,
    alternates: { canonical: `/articles/${article.slug}` },
    openGraph: { title: article.title, description: article.excerpt || undefined, url: `/articles/${article.slug}`, images: article.coverImage ? [{ url: article.coverImage }] : undefined, type: "article" },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article || article.status !== "PUBLISHED") notFound();

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const pageUrl = `${siteUrl}/articles/${article.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt || undefined,
    image: article.coverImage || undefined,
    datePublished: (article.publishedAt || article.createdAt).toISOString(),
    dateModified: article.updatedAt.toISOString(),
    author: { "@type": "Organization", name: SITE_NAME },
    publisher: { "@type": "Organization", name: SITE_NAME },
    mainEntityOfPage: pageUrl,
  };

  return (
    <div className="container-shell py-8 md:py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="max-w-4xl mx-auto">
        <div className="mb-4 flex flex-wrap items-center gap-2 text-sm text-zinc-400">
          <Link href="/" className="hover:text-brand-gold">الرئيسية</Link>
          <span>/</span>
          <Link href="/articles" className="hover:text-brand-gold">أخبار وتحليلات</Link>
          <span>/</span>
          <span className="text-zinc-200 line-clamp-1">{article.title}</span>
        </div>

        <article className="card-surface overflow-hidden">
          {article.coverImage && (
            <div className="relative aspect-video bg-zinc-900">
              <Image src={article.coverImage} alt={article.title} fill priority className="object-cover" />
            </div>
          )}
          <div className="p-6 md:p-8">
            <div className="flex flex-wrap items-center gap-3 text-sm text-zinc-400 mb-3">
              <span className="text-brand-gold font-semibold">{formatDateAr(article.publishedAt || article.createdAt)}</span>
              {article.series && (
                <>
                  <span>•</span>
                  <Link href={`/series/${article.series.slug}`} className="hover:text-brand-gold">
                    {article.series.nameAr || article.series.nameTr || article.series.originalName}
                  </Link>
                </>
              )}
            </div>

            <h1 className="text-2xl md:text-4xl font-extrabold text-white leading-tight">{article.title}</h1>
            {article.excerpt && <p className="mt-4 text-lg text-zinc-300 leading-8">{article.excerpt}</p>}

            <div className="mt-6 border-t border-white/10 pt-6">
              {/* Render simple HTML content (trusted admin-authored) */}
              <div
                className="prose prose-invert max-w-none prose-headings:font-extrabold prose-a:text-brand-gold prose-img:rounded-xl prose-p:leading-8 prose-li:leading-7"
                dangerouslySetInnerHTML={{ __html: article.content }}
              />
            </div>

            <div className="mt-8 border-t border-white/10 pt-5">
              <p className="text-sm text-zinc-400 mb-2">مشاركة المقال:</p>
              <ShareButtons url={pageUrl} title={article.title} />
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
