"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";

type SeriesOption = { id: number; nameAr: string | null; nameTr: string | null; originalName: string | null };

export default function AddEpisodesPage() {
  const [series, setSeries] = useState<SeriesOption[]>([]);
  const [seriesId, setSeriesId] = useState("");
  const [seasonNumber, setSeasonNumber] = useState("1");
  const [fromEpisode, setFromEpisode] = useState("1");
  const [toEpisode, setToEpisode] = useState("1");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/series", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => setSeries(data.items || []))
      .catch(() => setError("تعذر تحميل قائمة المسلسلات."));
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    setError("");
    const start = Number(fromEpisode);
    const end = Number(toEpisode);
    if (!seriesId || !Number.isInteger(start) || !Number.isInteger(end) || start < 1 || end < start || end - start > 199) {
      setError("اختر مسلسلًا وأدخل نطاق حلقات صحيحًا (حتى 200 حلقة في المرة).");
      setBusy(false);
      return;
    }
    try {
      const episodes = Array.from({ length: end - start + 1 }, (_, i) => ({ episodeNumber: start + i }));
      const response = await fetch("/api/admin/episodes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seriesId: Number(seriesId), seasonNumber: Number(seasonNumber), episodes }),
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
        <p className="text-sm leading-7 text-zinc-300">اختر المسلسل والموسم، ثم أدخل رقم أول حلقة وآخر حلقة. ستُنشأ الحلقات الناقصة فقط؛ لن تُحذف أو تُستبدل أي حلقة موجودة.</p>
        <div>
          <label className="label" htmlFor="series">المسلسل</label>
          <select id="series" className="input" value={seriesId} onChange={(e) => setSeriesId(e.target.value)} required>
            <option value="">اختر مسلسلًا</option>
            {series.map((item) => <option key={item.id} value={item.id}>{item.nameAr || item.nameTr || item.originalName || `مسلسل #${item.id}`}</option>)}
          </select>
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
