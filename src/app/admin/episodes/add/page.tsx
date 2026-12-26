"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";

type SeriesOption = { id: number; nameAr: string | null; nameTr: string | null; originalName: string | null };

export default function AddEpisodesPage() {
  const [series, setSeries] = useState<SeriesOption[]>([]);
  const [seriesId, setSeriesId] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [searching, setSearching] = useState(false);
  const [seasonNumber, setSeasonNumber] = useState("1");
  const [fromEpisode, setFromEpisode] = useState("1");
  const [toEpisode, setToEpisode] = useState("1");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadSeries(query = "") {
    setSearching(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set("q", query.trim());
      const response = await fetch(`/api/admin/series?${params.toString()}`, { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "تعذر البحث عن المسلسلات.");
      setSeries(data.items || []);
      setAppliedSearch(query);
      setSeriesId("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر تحميل قائمة المسلسلات.");
    } finally {
      setSearching(false);
    }
  }

  useEffect(() => {
    void loadSeries();
  }, []);

  async function searchSeries(e: React.FormEvent) {
    e.preventDefault();
    await loadSeries(searchTerm);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    setError("");
    const start = Number(fromEpisode);
    const end = Number(toEpisode);
    const season = Number(seasonNumber);
    if (!seriesId || !Number.isInteger(season) || season < 0 || season > 100 || !Number.isInteger(start) || !Number.isInteger(end) || start < 1 || end < start || end - start > 199) {
      setError("اختر مسلسلًا وأدخل موسمًا ونطاق حلقات صحيحًا (حتى 200 حلقة في المرة).");
      setBusy(false);
      return;
    }
    try {
      const episodes = Array.from({ length: end - start + 1 }, (_, i) => ({ episodeNumber: start + i }));
      const response = await fetch("/api/admin/episodes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seriesId: Number(seriesId), seasonNumber: season, episodes }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "فشلت الإضافة.");
      setMessage(`تمت إضافة ${data.inserted} حلقة جديدة. إجمالي الحلقات في الموسم: ${data.total}. الحلقات الموجودة مسبقًا لم تتغير.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ غير متوقع.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AdminShell title="إضافة حلقات يدوياً">
      <form onSubmit={submit} className="card-surface max-w-2xl p-5 space-y-4">
        <p className="text-sm leading-7 text-zinc-300">ابحث عن المسلسل باسمه العربي أو التركي أو اسمه الأصلي، ثم اختره وحدد الموسم ونطاق الحلقات. ستُنشأ الحلقات الناقصة فقط؛ لن تُحذف أو تُستبدل أي حلقة موجودة.</p>
        <div>
          <label className="label" htmlFor="series-search">البحث عن المسلسل</label>
          <div className="flex gap-2">
            <input
              id="series-search"
              className="input min-w-0 flex-1"
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void loadSeries(searchTerm); } }}
              placeholder="اكتب اسم المسلسل بالعربية أو التركية..."
            />
            <button className="btn-primary shrink-0" type="button" disabled={searching} onClick={() => void loadSeries(searchTerm)}>
              {searching ? "جارٍ البحث..." : "بحث"}
            </button>
          </div>
          <p className="mt-2 text-xs text-zinc-400">{appliedSearch ? `نتائج البحث عن «${appliedSearch}»: ${series.length}` : `المسلسلات المعروضة: ${series.length} (يمكنك البحث في كامل القائمة)`}</p>
        </div>
        <div>
          <label className="label" htmlFor="series">اختر المسلسل</label>
          <select id="series" className="input" value={seriesId} onChange={(e) => setSeriesId(e.target.value)} required>
            <option value="">اختر مسلسلًا من نتائج البحث</option>
            {series.map((item) => <option key={item.id} value={item.id}>{item.nameAr || item.nameTr || item.originalName || `مسلسل #${item.id}`}{item.nameAr && item.nameTr ? ` — ${item.nameTr}` : ""}</option>)}
          </select>
          {appliedSearch && series.length === 0 && <p className="mt-2 text-sm text-amber-300">لم نعثر على مسلسل بهذا الاسم. جرّب اسماً آخر.</p>}
        </div>
        <div>
          <label className="label" htmlFor="season">رقم الموسم (0 للحلقات الخاصة)</label>
          <input id="season" className="input" type="number" min="0" max="100" value={seasonNumber} onChange={(e) => setSeasonNumber(e.target.value)} required />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="from">من الحلقة</label>
            <input id="from" className="input" type="number" min="1" value={fromEpisode} onChange={(e) => setFromEpisode(e.target.value)} required />
          </div>
          <div>
            <label className="label" htmlFor="to">إلى الحلقة</label>
            <input id="to" className="input" type="number" min="1" value={toEpisode} onChange={(e) => setToEpisode(e.target.value)} required />
          </div>
        </div>
        <button className="btn-primary" type="submit" disabled={busy}>{busy ? "جارٍ الحفظ..." : "إضافة الحلقات"}</button>
        {message && <p role="status" className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-200">{message}</p>}
        {error && <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">{error}</p>}
      </form>
    </AdminShell>
  );
}
