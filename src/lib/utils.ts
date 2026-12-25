import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatDateAr(date?: string | Date | null): string {
  if (!date) return "غير متوفر";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "غير متوفر";
  return new Intl.DateTimeFormat("ar-SA", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(d);
}

export function formatShortDateAr(date?: string | Date | null): string {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("ar-SA", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(d);
}

export function formatRating(v?: number | null): string {
  if (v == null || Number.isNaN(v)) return "—";
  return v.toFixed(1);
}

export function truncate(text: string, max = 160): string {
  if (!text) return "";
  if (text.length <= max) return text;
  return text.slice(0, max).trimEnd() + "…";
}

export function safeText(...values: Array<string | null | undefined>): string {
  for (const v of values) {
    if (v && v.trim()) return v.trim();
  }
  return "";
}

export function getArabicSeriesTitle(series: {
  nameAr?: string | null;
  nameTr?: string | null;
  nameEn?: string | null;
  originalName?: string | null;
}): string {
  return safeText(series.nameAr, series.nameTr, series.originalName, series.nameEn, "مسلسل تركي");
}

export function getSeriesOverview(series: {
  customOverviewAr?: string | null;
  overviewAr?: string | null;
  overviewEn?: string | null;
  overviewTr?: string | null;
}): string {
  return safeText(
    series.customOverviewAr,
    series.overviewAr,
    series.overviewEn,
    series.overviewTr,
    "لا يتوفر ملخص عربي لهذا المسلسل حاليًا. سيتم تحديثه تلقائيًا عند توفره."
  );
}

export function seriesStatusLabel(status?: string | null): string {
  const map: Record<string, string> = {
    RETURNING: "مستمر",
    ENDED: "مكتمل",
    CANCELED: "ملغي",
    IN_PRODUCTION: "قيد الإنتاج",
    PLANNED: "مخطط له",
    RUMORED: "شائعات",
    UNKNOWN: "غير معروف",
  };
  return map[status || ""] || "غير معروف";
}

export function seriesStatusColor(status?: string | null): string {
  const map: Record<string, string> = {
    RETURNING: "bg-emerald-600/20 text-emerald-300 border-emerald-500/30",
    ENDED: "bg-sky-600/20 text-sky-300 border-sky-500/30",
    CANCELED: "bg-red-600/20 text-red-300 border-red-500/30",
    IN_PRODUCTION: "bg-amber-600/20 text-amber-300 border-amber-500/30",
    PLANNED: "bg-violet-600/20 text-violet-300 border-violet-500/30",
    RUMORED: "bg-zinc-600/20 text-zinc-300 border-zinc-500/30",
    UNKNOWN: "bg-zinc-600/20 text-zinc-300 border-zinc-500/30",
  };
  return map[status || ""] || map.UNKNOWN;
}

export function slugifyArabicLatin(input: string): string {
  // basic slug: keep latin letters/numbers, convert spaces to dashes, transliterate-ish fallback by stripping
  const base = input
    .toLowerCase()
    .trim()
    .replace(/[\u0600-\u06FF]/g, "") // remove arabic chars for URL safety
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return base;
}

export function buildSeriesSlug(name: string, tmdbId: number): string {
  const base = slugifyArabicLatin(name);
  return base ? `${base}-${tmdbId}` : `series-${tmdbId}`;
}

export function buildArticleSlug(title: string): string {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/[^\p{L}\p{N}-]+/gu, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  const suffix = Date.now().toString(36).slice(-5);
  return base ? `${base}-${suffix}` : `article-${suffix}`;
}

export function toInt(value: unknown, fallback = 0): number {
  const n = Number(value);
  return Number.isFinite(n) ? Math.floor(n) : fallback;
}

export function getYear(date?: string | Date | null): string {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "—";
  return String(d.getFullYear());
}
