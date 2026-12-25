"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, Loader2 } from "lucide-react";
import { SeriesCard } from "@/components/SeriesCard";

type FiltersMeta = { genres: string[]; years: number[] };
type SearchItem = any;

const STATUS_OPTIONS = [
  { value: "", label: "كل الحالات" },
  { value: "RETURNING", label: "مستمر" },
  { value: "ENDED", label: "مكتمل" },
  { value: "IN_PRODUCTION", label: "قيد الإنتاج" },
  { value: "PLANNED", label: "مخطط له" },
  { value: "CANCELED", label: "ملغي" },
];

const SORT_OPTIONS = [
  { value: "popularity", label: "الأكثر شعبية" },
  { value: "latest", label: "الأحدث" },
  { value: "rating", label: "الأعلى تقييمًا" },
  { value: "episodes", label: "عدد الحلقات" },
  { value: "name", label: "الاسم" },
];

export function SearchClient({ initialMeta }: { initialMeta: FiltersMeta }) {
  const router = useRouter();
  const sp = useSearchParams();

  const [q, setQ] = useState(sp.get("q") || "");
  const [genre, setGenre] = useState(sp.get("genre") || "");
  const [year, setYear] = useState(sp.get("year") || "");
  const [status, setStatus] = useState(sp.get("status") || "");
  const [minRating, setMinRating] = useState(sp.get("minRating") || "");
  const [sort, setSort] = useState(sp.get("sort") || "popularity");
  const [items, setItems] = useState<SearchItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<SearchItem[]>([]);
  const [showSuggest, setShowSuggest] = useState(false);

  const queryString = useMemo(() => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (genre) p.set("genre", genre);
    if (year) p.set("year", year);
    if (status) p.set("status", status);
    if (minRating) p.set("minRating", minRating);
    if (sort) p.set("sort", sort);
    return p.toString();
  }, [q, genre, year, status, minRating, sort]);

  useEffect(() => {
    setQ(sp.get("q") || "");
    setGenre(sp.get("genre") || "");
    setYear(sp.get("year") || "");
    setStatus(sp.get("status") || "");
    setMinRating(sp.get("minRating") || "");
    setSort(sp.get("sort") || "popularity");
  }, [sp]);

  useEffect(() => {
    const run = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?${queryString}`, { cache: "no-store" });
        const data = await res.json();
        setItems(data.items || []);
        setTotal(data.total || 0);
      } catch {
        setItems([]);
      } finally {
        setLoading(false);
      }
    };
    run();
  }, [queryString]);

  // suggestions
  useEffect(() => {
    const handle = setTimeout(async () => {
      if (!q || q.trim().length < 2) { setSuggestions([]); return; }
      try {
        const res = await fetch(`/api/search?mode=suggest&q=${encodeURIComponent(q.trim())}`);
        const data = await res.json();
        setSuggestions(data.items || []);
      } catch { setSuggestions([]); }
    }, 250);
    return () => clearTimeout(handle);
  }, [q]);

  const apply = (e?: React.FormEvent) => {
    e?.preventDefault();
    router.push(`/search${queryString ? `?${queryString}` : ""}`);
    setShowSuggest(false);
  };

  return (
    <div className="container-shell py-8 md:py-12">
      <div className="mb-8">
        <p className="text-brand-gold font-semibold mb-2">اكتشف الدراما التركية</p>
        <h1 className="text-3xl md:text-4xl font-extrabold text-white">بحث المسلسلات</h1>
        <p className="mt-2 text-zinc-400">ابحث بالاسم العربي أو التركي أو اسم الممثل، واستخدم الفلاتر للوصول بسرعة.</p>
      </div>

      <form onSubmit={apply} className="card-surface p-4 md:p-5 space-y-4">
        <div className="relative">
          <label className="label" htmlFor="q">كلمة البحث</label>
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-500" />
            <input
              id="q"
              value={q}
              onChange={(e) => { setQ(e.target.value); setShowSuggest(true); }}
              onFocus={() => setShowSuggest(true)}
              className="input pr-10"
              placeholder="مثال: المدينة البعيدة، Uzak Şehir، أو اسم ممثل..."
            />
          </div>
          {showSuggest && suggestions.length > 0 && (
            <div className="absolute z-20 mt-2 w-full rounded-xl border border-white/10 bg-[#141414] shadow-2xl overflow-hidden">
              {suggestions.map((s) => (
                <button
                  type="button"
                  key={s.slug}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => { setQ(s.nameAr || s.nameTr || s.originalName || ""); setSuggestions([]); setShowSuggest(false); router.push(`/search?q=${encodeURIComponent(s.nameAr || s.nameTr || s.originalName || "")}`); }}
                  className="w-full text-right px-4 py-3 hover:bg-white/5 flex items-center justify-between gap-3 border-b border-white/5 last:border-0"
                >
                  <div>
                    <div className="text-sm font-semibold text-white">{s.nameAr || s.nameTr || s.originalName}</div>
                    <div className="text-xs text-zinc-500" dir="ltr">{s.nameTr || s.originalName}{s.year ? ` • ${s.year}` : ""}</div>
                  </div>
                  <span className="text-xs text-brand-gold">فتح</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label className="label">السنة</label>
            <select className="input" value={year} onChange={(e) => setYear(e.target.value)}>
              <option value="">كل السنوات</option>
              {initialMeta.years.map((y) => <option key={y} value={String(y)}>{y}</option>)}
            </select>
          </div>
          <div>
            <label className="label">التصنيف</label>
            <select className="input" value={genre} onChange={(e) => setGenre(e.target.value)}>
              <option value="">كل التصنيفات</option>
              {initialMeta.genres.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <div>
            <label className="label">حالة المسلسل</label>
            <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
              {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
          <div>
            <label className="label">الحد الأدنى للتقييم</label>
            <select className="input" value={minRating} onChange={(e) => setMinRating(e.target.value)}>
              <option value="">الكل</option>
              <option value="6">6+</option>
              <option value="7">7+</option>
              <option value="7.5">7.5+</option>
              <option value="8">8+</option>
            </select>
          </div>
          <div>
            <label className="label">الترتيب</label>
            <select className="input" value={sort} onChange={(e) => setSort(e.target.value)}>
              {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button type="submit" className="btn-primary"><SlidersHorizontal className="h-4 w-4" /> تطبيق البحث</button>
          <button type="button" className="btn-outline" onClick={() => { setQ(""); setGenre(""); setYear(""); setStatus(""); setMinRating(""); setSort("popularity"); router.push("/search"); }}>مسح</button>
        </div>
      </form>

      <div className="mt-8 flex items-center justify-between gap-4">
        <p className="text-sm text-zinc-400">{loading ? "جارٍ البحث..." : `النتائج: ${total.toLocaleString("ar-EG")} مسلسل`}</p>
      </div>

      {loading ? (
        <div className="py-16 flex items-center justify-center text-zinc-400 gap-3"><Loader2 className="h-5 w-5 animate-spin" /> جارٍ تحميل النتائج...</div>
      ) : items.length === 0 ? (
        <div className="py-16 text-center card-surface mt-6">
          <p className="text-white font-bold text-lg">لا توجد نتائج مطابقة</p>
          <p className="text-zinc-400 mt-2">جرّب تعديل كلمة البحث أو الفلاتر.</p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-5">
          {items.map((s) => <SeriesCard key={s.slug} series={s} />)}
        </div>
      )}
    </div>
  );
}
