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
    <section className="py-8 md:py-12">
      <div className="container-shell">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-3">
              <span className="h-8 w-1.5 shrink-0 rounded-full bg-brand-red" />
              <h2 className="section-title">{title}</h2>
            </div>
            {subtitle && <p className="section-subtitle mr-5 line-clamp-1">{subtitle}</p>}
          </div>
          {href && (
            <Link
              href={href}
              className="inline-flex shrink-0 items-center gap-1 text-xs sm:text-sm font-semibold text-brand-gold hover:text-brand-goldLight transition"
            >
              عرض المزيد
              <ChevronLeft className="h-4 w-4" />
            </Link>
          )}
        </div>
        <div
          className="flex gap-3 sm:gap-4 overflow-x-auto overflow-y-hidden pb-3 no-scrollbar snap-x snap-mandatory"
          aria-label={title}
        >
          {series.map((s) => (
            <div
              key={s.id || s.slug}
              className="w-[42%] sm:w-[30%] md:w-[22%] lg:w-[16%] shrink-0 snap-start"
            >
              <SeriesCard series={s} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
