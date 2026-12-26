"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";

type SeriesOption = { id: number; nameAr: string | null; nameTr: string | null; originalName: string | null };
type ExistingEpisode = {
  id: number;
  seasonNumber: number;
  episodeNumber: number;
  nameAr: string | null;
  nameEn: string | null;
  airDate: string | null;
  runtime: number | null;
  videoUrl: string | null;
  videoFormat: string | null;
};
type ExistingData = {
  series: { id: number; slug: string; nameAr: string | null; nameTr: string | null; originalName: string | null };
  episodes: ExistingEpisode[];
};

export default function AddEpisodesPage() {
  const [series, setSeries] = useState<SeriesOption[]>([]);
  const [seriesId, setSeriesId] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [searching, setSearching] = useState(false);
  const [existing, setExisting] = useState<ExistingData | null>(null);
  const [loadingExisting, setLoadingExisting] = useState(false);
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
      setExisting(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر تحميل قائمة المسلسلات.");
    } finally {
      setSearching(false);
    }
  }

  async function loadExisting(id: number) {
    setLoadingExisting(true);
    try {
      const response = await fetch(`/api/admin/episodes?seriesId=${id}`, { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "تعذر جلب الحلقات الموجودة.");
      setExisting(data);
    } catch (err) {
      setExisting(null);
      setError(err instanceof Error ? err.message : "تعذر جلب الحلقات الموجودة.");
    } finally {
      setLoadingExisting(false);
    }
  }

  useEffect(() => {
    void loadSeries();
  }, []);

  useEffect(() => {
    if (!seriesId) {
      setExisting(null);
      return;
    }
    void loadExisting(Number(seriesId));
  }, [seriesId]);

  const selectedSeason = Number(seasonNumber);
  const currentSeasonEpisodes = existing?.episodes
    .filter((episode) => episode.seasonNumber === selectedSeason)
    .sort((a, b) => a.episodeNumber - b.episodeNumber) || [];
  const start = Number(fromEpisode);
  const end = Number(toEpisode);
  const validRange = Number.isInteger(start) && Number.isInteger(end) && start >= 1 && end >= start && end - start <= 199;
  const existingNumbers = new Set(currentSeasonEpisodes.map((episode) => episode.episodeNumber));
  const missingNumbers = validRange
    ? Array.from({ length: end - start + 1 }, (_, index) => start + index).filter((number) => !existingNumbers.has(number))
    : [];
  const seasons = existing
    ? Array.from(new Set(existing.episodes.map((episode) => episode.seasonNumber))).sort((a, b) => a - b)
    : [];
  const episodesWithVideo = currentSeasonEpisodes.filter((episode) => Boolean(episode.videoUrl)).length;

  async function searchSeries(e: React.FormEvent) {
    e.preventDefault();
    await loadSeries(searchTerm);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    setError("");
    const season = Number(seasonNumber);
    if (!seriesId || !existing || !Number.isInteger(season) || season < 0 || season > 100 || !validRange) {
      setError("اختر مسلسلًا وأدخل موسمًا ونطاق حلقات صحيحًا (حتى 200 حلقة في المرة).");
      setBusy(false);
      return;
    }
    if (missingNumbers.length === 0) {
      setError("كل أرقام الحلقات في هذا النطاق موجودة بالفعل؛ لا توجد حلقات جديدة لإضافتها.");
      setBusy(false);
      return;
    }
    try {
      const episodes = missingNumbers.map((episodeNumber) => ({ episodeNumber }));
      const response = await fetch("/api/admin/episodes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seriesId: Number(seriesId), seasonNumber: season, episodes }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "فشلت الإضافة.");
      setMessage(`تمت إضافة ${data.inserted} حلقة جديدة. إجمالي الحلقات في الموسم: ${data.total}. الحلقات الموجودة وروابط مشاهدتها لم تتغير.`);
      await loadExisting(Number(seriesId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ غير متوقع.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AdminShell title="إضافة حلقات يدوياً">
      <form onSubmit={submit} className="card-surface max-w-2xl p-5 space-y-4">
        <p className="text-sm leading-7 text-zinc-300">ابحث عن المسلسل باسمه العربي أو التركي أو اسمه الأصلي. ستظهر المواسم والحلقات الموجودة قبل الإضافة، وسيتم إرسال الحلقات الناقصة فقط دون حذف أو استبدال أي بيانات موجودة.</p>
        <div>
          <label className="label" htmlFor="series-search">البحث عن المسلسل</label>
          <div className="space-y-2">
            <input
              id="series-search"
              className="input w-full"
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void loadSeries(searchTerm); } }}
              placeholder="اكتب اسم المسلسل بالعربية أو التركية..."
            />
            <button className="btn-primary w-full min-h-12 text-base" type="button" disabled={searching} onClick={() => void loadSeries(searchTerm)}>
              {searching ? "جارٍ البحث..." : "ابحث عن المسلسل"}
            </button>
          </div>
          <p className="mt-2 text-xs text-zinc-400">{appliedSearch ? `نتائج البحث عن «${appliedSearch}»: ${series.length}` : `المسلسلات المعروضة: ${series.length} (يمكنك البحث في كامل القائمة)`}</p>
        </div>
        <div>
          <label className="label" htmlFor="series">اختر المسلسل</label>
          <select id="series" className="input" value={seriesId} onChange={(e) => { setSeriesId(e.target.value); setMessage(""); setError(""); }} required>
            <option value="">اختر مسلسلًا من نتائج البحث</option>
            {series.map((item) => <option key={item.id} value={item.id}>{item.nameAr || item.nameTr || item.originalName || `مسلسل #${item.id}`}{item.nameAr && item.nameTr ? ` — ${item.nameTr}` : ""}</option>)}
          </select>
          {appliedSearch && series.length === 0 && <p className="mt-2 text-sm text-amber-300">لم نعثر على مسلسل بهذا الاسم. جرّب اسماً آخر.</p>}
        </div>

        {seriesId && (
          <section className="rounded-xl border border-white/10 bg-white/[0.03] p-4 space-y-3" aria-live="polite">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-semibold text-white">المواسم والحلقات المسجلة</h2>
              {loadingExisting && <span className="text-xs text-zinc-400">جارٍ التحميل...</span>}
            </div>
            {existing && !loadingExisting && (
              <>
                <p className="text-sm text-zinc-300">
                  إجمالي الحلقات المسجلة: <strong>{existing.episodes.length}</strong>
                  {seasons.length > 0 ? ` — المواسم الموجودة: ${seasons.map((number) => number === 0 ? "خاص" : number).join("، ")}` : " — لا توجد حلقات مسجلة بعد."}
                </p>
                <div className="rounded-lg bg-black/20 p-3 space-y-2">
                  <p className="text-sm font-medium">الموسم {selectedSeason === 0 ? "الخاص" : selectedSeason}</p>
                  <p className="text-xs text-zinc-400">
                    الحلقات الموجودة: {currentSeasonEpisodes.length} — منها {episodesWithVideo} برابط مشاهدة
                  </p>
                  {currentSeasonEpisodes.length > 0 ? (
                    <p className="text-sm leading-7 text-zinc-200 break-words">
                      أرقام الحلقات: {currentSeasonEpisodes.map((episode) => episode.episodeNumber).join("، ")}
                    </p>
                  ) : (
                    <p className="text-sm text-zinc-400">لا توجد حلقات مسجلة لهذا الموسم.</p>
                  )}
                </div>
              </>
            )}
          </section>
        )}

        <div>
          <label className="label" htmlFor="season">رقم الموسم (0 للحلقات الخاصة)</label>
          <input id="season" className="input" type="number" min="0" max="100" value={seasonNumber} onChange={(e) => setSeasonNumber(e.target.value)} required />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="from">من الحلقة</label>
            <input id="from" className="input" type="number" min="1" max="10000" value={fromEpisode} onChange={(e) => setFromEpisode(e.target.value)} required />
          </div>
          <div>
            <label className="label" htmlFor="to">إلى الحلقة</label>
            <input id="to" className="input" type="number" min="1" max="10000" value={toEpisode} onChange={(e) => setToEpisode(e.target.value)} required />
          </div>
        </div>

        {seriesId && validRange && existing && (
          <div className="rounded-lg border border-sky-500/20 bg-sky-500/5 p-3 space-y-2">
            <p className="text-sm text-zinc-200">في النطاق من {start} إلى {end}:</p>
            <p className="text-sm font-semibold text-white">الحلقات الناقصة: {missingNumbers.length}</p>
            <p className="text-sm leading-7 text-zinc-300 break-words">
              {missingNumbers.length ? missingNumbers.join("، ") : "لا توجد حلقات ناقصة في هذا النطاق."}
            </p>
            {missingNumbers.length > 0 && <p className="text-xs text-zinc-400">سيتم إرسال هذه الأرقام فقط، ولن تتأثر الحلقات الموجودة أو روابط المشاهدة.</p>}
          </div>
        )}

        <button className="btn-primary" type="submit" disabled={busy || loadingExisting || (Boolean(seriesId) && (!existing || missingNumbers.length === 0))}>
          {busy ? "جارٍ الحفظ..." : `إضافة ${missingNumbers.length} حلقة ناقصة`}
        </button>
        {message && <p role="status" className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-200">{message}</p>}
        {error && <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">{error}</p>}
      </form>
    </AdminShell>
  );
}
