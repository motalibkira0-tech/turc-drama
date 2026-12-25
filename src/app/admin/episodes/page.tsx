"use client";

import { useEffect, useMemo, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Search, Save, PlayCircle, CheckCircle2, AlertCircle } from "lucide-react";

type SeriesOption = {
  id: number;
  slug: string;
  nameAr: string | null;
  nameTr: string | null;
  originalName: string | null;
};

type EpisodeRow = {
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

type Draft = { videoUrl: string; videoFormat: string };

export default function AdminEpisodesPage() {
  const [q, setQ] = useState("");
  const [seriesList, setSeriesList] = useState<SeriesOption[]>([]);
  const [loadingSeries, setLoadingSeries] = useState(true);
  const [selected, setSelected] = useState<SeriesOption | null>(null);
  const [episodes, setEpisodes] = useState<EpisodeRow[]>([]);
  const [loadingEpisodes, setLoadingEpisodes] = useState(false);
  const [seasonFilter, setSeasonFilter] = useState("all");
  const [drafts, setDrafts] = useState<Record<number, Draft>>({});
  const [savingId, setSavingId] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadSeries = async (query = q) => {
    setLoadingSeries(true);
    try {
      const res = await fetch(`/api/admin/series?q=${encodeURIComponent(query)}`, { cache: "no-store" });
      const data = await res.json();
      setSeriesList(data.items || []);
    } catch {
      setSeriesList([]);
    } finally {
      setLoadingSeries(false);
    }
  };

  useEffect(() => { loadSeries(""); }, []); // eslint-disable-line

  const openSeries = async (series: SeriesOption) => {
    setSelected(series);
    setEpisodes([]);
    setDrafts({});
    setSeasonFilter("all");
    setMessage("");
    setError("");
    setLoadingEpisodes(true);
    try {
      const res = await fetch(`/api/admin/episodes?seriesId=${series.id}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "فشل تحميل الحلقات");
      const list: EpisodeRow[] = data.episodes || [];
      setEpisodes(list);
      setDrafts(
        Object.fromEntries(
          list.map((ep) => [ep.id, { videoUrl: ep.videoUrl || "", videoFormat: ep.videoFormat || "" }])
        )
      );
      const seasons = Array.from(new Set(list.map((ep) => ep.seasonNumber))).sort((a, b) => a - b);
      setSeasonFilter(seasons.length > 0 ? String(seasons[seasons.length - 1]) : "all");
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطأ غير متوقع");
    } finally {
      setLoadingEpisodes(false);
    }
  };

  const seasons = useMemo(
    () => Array.from(new Set(episodes.map((ep) => ep.seasonNumber))).sort((a, b) => a - b),
    [episodes]
  );

  const visibleEpisodes = useMemo(
    () => (seasonFilter === "all" ? episodes : episodes.filter((ep) => String(ep.seasonNumber) === seasonFilter)),
    [episodes, seasonFilter]
  );

  const updateDraft = (id: number, patch: Partial<Draft>) => {
    setDrafts((prev) => {
      const current = prev[id] || { videoUrl: "", videoFormat: "" };
      return {
        ...prev,
        [id]: {
          videoUrl: patch.videoUrl ?? current.videoUrl,
          videoFormat: patch.videoFormat ?? current.videoFormat,
        },
      };
    });
  };

  const saveEpisode = async (ep: EpisodeRow) => {
    const draft = drafts[ep.id] || { videoUrl: "", videoFormat: "" };
    setSavingId(ep.id);
    setMessage("");
    setError("");
    try {
      const res = await fetch("/api/admin/episodes", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: ep.id, videoUrl: draft.videoUrl.trim(), videoFormat: draft.videoFormat || null }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "فشل الحفظ");
      setEpisodes((prev) =>
        prev.map((row) =>
          row.id === ep.id
            ? { ...row, videoUrl: data.episode.videoUrl, videoFormat: data.episode.videoFormat }
            : row
        )
      );
      setMessage(
        data.episode.videoUrl
          ? `تم حفظ رابط الفيديو: الموسم ${ep.seasonNumber} • الحلقة ${ep.episodeNumber}`
          : `تم حذف رابط الفيديو: الموسم ${ep.seasonNumber} • الحلقة ${ep.episodeNumber}`
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطأ غير متوقع");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <AdminShell title="مشغل الحلقات">
      <div className="mb-4 rounded-xl border border-brand-gold/20 bg-brand-gold/5 p-4 text-xs leading-6 text-zinc-300">
        أضف هنا روابط فيديو <span className="font-bold text-white">YouTube الرسمي</span> أو <span className="font-bold text-white">MP4</span> أو <span className="font-bold text-white">HLS (m3u8)</span> التي تملك حق نشرها أو بثها فقط.
        تظهر هذه الروابط كمشغّل فيديو داخل صفحة الحلقة، كما تُضاف فيديوهات الحلقات تلقائيًا من قنوات القنوات التركية الرسمية عند تفعيل مفتاح YouTube API. اترك الحقل فارغًا واحفظ لحذف الرابط.
      </div>

      <div className="card-surface p-4 mb-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
            <input
              className="input pr-9"
              placeholder="ابحث عن مسلسل بالاسم العربي أو التركي..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && loadSeries()}
            />
          </div>
          <button className="btn-primary" onClick={() => loadSeries()}>بحث</button>
        </div>

        {loadingSeries ? (
          <p className="mt-4 text-sm text-zinc-400">جارٍ تحميل المسلسلات...</p>
        ) : seriesList.length === 0 ? (
          <p className="mt-4 text-sm text-zinc-400">لا توجد نتائج. جرّب اسمًا آخر.</p>
        ) : (
          <div className="mt-4 max-h-60 overflow-y-auto grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {seriesList.map((s) => {
              const active = selected?.id === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => openSeries(s)}
                  className={`text-right rounded-lg border px-3 py-2 transition ${
                    active
                      ? "border-brand-gold/60 bg-brand-gold/10 text-brand-gold"
                      : "border-white/10 bg-white/[0.02] text-zinc-300 hover:border-brand-gold/30 hover:text-white"
                  }`}
                >
                  <span className="block text-sm font-bold">{s.nameAr || s.nameTr || s.originalName}</span>
                  <span className="block text-[11px] text-zinc-500" dir="ltr">{s.nameTr || s.originalName}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {message && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-200">
          <CheckCircle2 className="h-4 w-4" /> {message}
        </div>
      )}
      {error && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-200">
          <AlertCircle className="h-4 w-4" /> {error}
        </div>
      )}

      {selected && (
        <div className="card-surface overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 p-4">
            <div>
              <h2 className="font-bold text-white flex items-center gap-2">
                <PlayCircle className="h-5 w-5 text-brand-gold" />
                {selected.nameAr || selected.nameTr || selected.originalName}
              </h2>
              <p className="text-xs text-zinc-500 mt-1">
                {episodes.length} حلقة • <a className="text-brand-gold hover:underline" href={`/series/${selected.slug}`} target="_blank" rel="noreferrer">عرض الصفحة</a>
              </p>
            </div>
            {seasons.length > 0 && (
              <label className="text-xs text-zinc-400 flex items-center gap-2">
                الموسم:
                <select className="input !py-2 !w-auto text-sm" value={seasonFilter} onChange={(e) => setSeasonFilter(e.target.value)}>
                  <option value="all">كل المواسم</option>
                  {seasons.map((sn) => (
                    <option key={sn} value={String(sn)}>{sn === 0 ? "الحلقات الخاصة" : `الموسم ${sn}`}</option>
                  ))}
                </select>
              </label>
            )}
          </div>

          {loadingEpisodes ? (
            <p className="p-6 text-center text-sm text-zinc-400">جارٍ تحميل الحلقات...</p>
          ) : visibleEpisodes.length === 0 ? (
            <p className="p-6 text-center text-sm text-zinc-400">لا توجد حلقات محفوظة لهذا المسلسل بعد.</p>
          ) : (
            <div>
              {visibleEpisodes.map((ep) => {
                const draft = drafts[ep.id] || { videoUrl: "", videoFormat: "" };
                const epLabel = ep.nameAr || ep.nameEn || `الحلقة ${ep.episodeNumber}`;
                return (
                  <div key={ep.id} className="border-b border-white/5 p-3 last:border-b-0 grid gap-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_130px_auto] lg:items-center">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-white flex items-center gap-2">
                        <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-md bg-brand-red/15 px-1.5 text-xs font-bold text-brand-red">
                          {ep.episodeNumber}
                        </span>
                        <span className="truncate">{epLabel}</span>
                        {ep.videoUrl ? (
                          <span className="shrink-0 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                            مشغّل مضاف
                          </span>
                        ) : null}
                      </p>
                      <p className="mt-1 text-[11px] text-zinc-500">
                        الموسم {ep.seasonNumber}
                        {ep.airDate ? ` • ${String(ep.airDate).slice(0, 10)}` : ""}
                        {ep.runtime ? ` • ${ep.runtime} دقيقة` : ""}
                      </p>
                    </div>

                    <input
                      dir="ltr"
                      className="input !py-2 text-xs"
                      placeholder="https://www.youtube.com/watch?v=...  أو  https://example.com/video.mp4  أو  .m3u8"
                      value={draft.videoUrl}
                      onChange={(e) => updateDraft(ep.id, { videoUrl: e.target.value })}
                    />

                    <select
                      className="input !py-2 text-xs"
                      value={draft.videoFormat}
                      onChange={(e) => updateDraft(ep.id, { videoFormat: e.target.value })}
                    >
                      <option value="">تلقائي (حسب الرابط)</option>
                      <option value="youtube">YouTube</option>
                      <option value="mp4">MP4</option>
                      <option value="hls">HLS (m3u8)</option>
                    </select>

                    <button
                      type="button"
                      className="btn-primary !px-3 !py-2 text-xs"
                      disabled={savingId === ep.id}
                      onClick={() => saveEpisode(ep)}
                    >
                      <Save className="h-3.5 w-3.5" /> {savingId === ep.id ? "..." : "حفظ"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </AdminShell>
  );
}
