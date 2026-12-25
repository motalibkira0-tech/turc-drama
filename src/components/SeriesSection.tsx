import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { SeriesCard } from "./SeriesCard";

type Props = {
  title: string;
  subtitle?: string;
  href?: string;
  series: any[];
};

export function SeriesSection({ title, subtitle, href, series }: Props) {
  if (!series || series.length === 0) return null;
  return (
    <section className="py-10 md:py-14">
      <div className="container-shell">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <span className="h-8 w-1.5 rounded-full bg-brand-red" />
              <h2 className="section-title">{title}</h2>
            </div>
            {subtitle && <p className="section-subtitle mr-5">{subtitle}</p>}
          </div>
          {href && (
            <Link href={href} className="hidden sm:inline-flex items-center gap-1 text-sm font-semibold text-brand-gold hover:text-brand-goldLight transition">
              عرض المزيد
              <ChevronLeft className="h-4 w-4" />
            </Link>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-5">
          {series.map((s) => (
            <SeriesCard key={s.id || s.slug} series={s} />
          ))}
        </div>
      </div>
    </section>
  );
}
