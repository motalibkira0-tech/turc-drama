"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Search, Save, Star, Pin, EyeOff, Lock } from "lucide-react";

type SeriesItem = {
  id: number;
  slug: string;
  tmdbId: number;
  nameAr: string | null;
  nameTr: string | null;
  originalName: string | null;
  status: string;
  voteAverage: number;
  popularity: number;
  isFeatured: boolean;
  isPinned: boolean;
  isHidden: boolean;
  isManualLock?: boolean;
  lastSyncedAt: string | null;
};

export default function AdminSeriesPage() {
  const [q, setQ] = useState("");
  const [items, setItems] = useState<SeriesItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [message, setMessage] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/series?q=${encodeURIComponent(q)}`, { cache: "no-store" });
      const data = await res.json();
      setItems(data.items || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []); // eslint-disable-line

  const save = async (item: SeriesItem) => {
    setSavingId(item.id);
    setMessage("");
    try {
      const res = await fetch("/api/admin/series", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: item.id,
          nameAr: item.nameAr,
          isFeatured: item.isFeatured,
          isPinned: item.isPinned,
          isHidden: item.isHidden,
          isManualLock: item.isManualLock ?? false,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "فشل الحفظ");
      setMessage(`تم حفظ: ${item.nameAr || item.nameTr || item.originalName}`);
    } catch (e: any) {
      setMessage(e.message || "خطأ");
    } finally {
      setSavingId(null);
    }
  };

  const updateLocal = (id: number, patch: Partial<SeriesItem>) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  return (
    <AdminShell title="إدارة المسلسلات">
      <div className="card-surface p-4 mb-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
          <input className="input pr-9" placeholder="بحث عن مسلسل..." value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && load()} />
        </div>
        <button className="btn-primary" onClick={load}>بحث</button>
      </div>

      {message && <div className="mb-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-200">{message}</div>}

      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-white/5 text-zinc-300">
              <tr>
                <th className="text-right p-3 font-semibold">المسلسل</th>
                <th className="text-right p-3 font-semibold">TMDB</th>
                <th className="text-right p-3 font-semibold">التقييم</th>
                <th className="text-right p-3 font-semibold">خيارات</th>
                <th className="text-right p-3 font-semibold">حفظ</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="p-6 text-center text-zinc-400">جارٍ التحميل...</td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={5} className="p-6 text-center text-zinc-400">لا توجد مسلسلات. شغّل المزامنة أولاً.</td></tr>
              ) : items.map((item) => (
                <tr key={item.id} className="border-t border-white/5 align-top">
                  <td className="p-3 min-w-[260px]">
                    <input
                      className="input !py-2 mb-2"
                      value={item.nameAr || ""}
                      onChange={(e) => updateLocal(item.id, { nameAr: e.target.value })}
                      placeholder="الاسم العربي"
                    />
                    <div className="text-xs text-zinc-500" dir="ltr">{item.nameTr || item.originalName}</div>
                    <a href={`/series/${item.slug}`} target="_blank" className="text-xs text-brand-gold hover:underline">عرض الصفحة</a>
                  </td>
                  <td className="p-3 text-zinc-400 whitespace-nowrap">#{item.tmdbId}</td>
                  <td className="p-3 text-zinc-300 whitespace-nowrap">{item.voteAverage?.toFixed(1)} <span className="text-zinc-500 text-xs">/ شعبية {Math.round(item.popularity || 0)}</span></td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-2">
                      <label className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs cursor-pointer ${item.isFeatured ? "border-brand-gold/40 bg-brand-gold/10 text-brand-gold" : "border-white/10 text-zinc-400"}`}>
                        <input type="checkbox" className="hidden" checked={item.isFeatured} onChange={(e) => updateLocal(item.id, { isFeatured: e.target.checked })} />
                        <Star className="h-3.5 w-3.5" /> مميز
                      </label>
                      <label className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs cursor-pointer ${item.isPinned ? "border-sky-400/40 bg-sky-400/10 text-sky-300" : "border-white/10 text-zinc-400"}`}>
                        <input type="checkbox" className="hidden" checked={item.isPinned} onChange={(e) => updateLocal(item.id, { isPinned: e.target.checked })} />
                        <Pin className="h-3.5 w-3.5" /> تثبيت
                      </label>
                      <label className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs cursor-pointer ${item.isHidden ? "border-red-400/40 bg-red-400/10 text-red-300" : "border-white/10 text-zinc-400"}`}>
                        <input type="checkbox" className="hidden" checked={item.isHidden} onChange={(e) => updateLocal(item.id, { isHidden: e.target.checked })} />
                        <EyeOff className="h-3.5 w-3.5" /> إخفاء
                      </label>
                      <label className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs cursor-pointer ${item.isManualLock ? "border-amber-400/40 bg-amber-400/10 text-amber-300" : "border-white/10 text-zinc-400"}`}>
                        <input type="checkbox" className="hidden" checked={!!item.isManualLock} onChange={(e) => updateLocal(item.id, { isManualLock: e.target.checked })} />
                        <Lock className="h-3.5 w-3.5" /> قفل التعديل
                      </label>
                    </div>
                  </td>
                  <td className="p-3">
                    <button className="btn-primary !px-3 !py-2 text-xs" disabled={savingId === item.id} onClick={() => save(item)}>
                      <Save className="h-3.5 w-3.5" /> {savingId === item.id ? "..." : "حفظ"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="mt-4 text-xs text-zinc-500 leading-6">
        ملاحظة: &quot;قفل التعديل&quot; يمنع المزامنة التلقائية من استبدال الاسم العربي/الملخص الذي عدّلته يدوياً. البيانات التشغيلية (مثل التقييمات والمواسم) قد تتحدث حسب منطق المزامنة.
      </p>
    </AdminShell>
  );
}
