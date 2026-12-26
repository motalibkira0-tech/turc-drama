"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { RefreshCw, CheckCircle2, XCircle, Clock, ExternalLink } from "lucide-react";

type Log = {
  id: number;
  type: string;
  status: string;
  message: string | null;
  createdAt: string;
  finishedAt: string | null;
  details?: {
    scanned?: number;
    created?: number;
    updated?: number;
    errors?: number;
    cursor?: number;
    nextCursor?: number;
    totalSeasons?: number;
    batchSize?: number;
  } | null;
};

const ACTIONS_URL = "https://github.com/motalibkira0-tech/turc-drama/actions/workflows/sync.yml";
const TYPE_LABELS: Record<string, string> = {
  SERIES: "المسلسلات",
  EPISODES: "الحلقات",
  RATINGS: "التقييمات",
  FULL: "مزامنة كاملة",
  MANUAL: "يدوي",
};

export default function AdminSyncPage() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/sync", { cache: "no-store" });
      const data = await res.json();
      setLogs(data.items || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  return (
    <AdminShell title="المزامنة والتحديث">
      <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
        <div className="card-surface p-5">
          <h2 className="font-bold text-white mb-4">تشغيل المزامنة</h2>
          <a href={ACTIONS_URL} target="_blank" rel="noopener noreferrer" className="btn-primary w-full justify-center">
            <ExternalLink className="h-4 w-4" /> فتح صفحة المزامنة في GitHub Actions
          </a>
          <p className="mt-3 text-sm text-zinc-400 leading-7">
            اضغط في GitHub على زر <span className="font-semibold text-white">Run workflow</span> لتشغيل المزامنة يدوياً، أو انتظر التشغيل اليومي التلقائي (03:00 UTC).
            تستغرق المزامنة الكاملة عدة دقائق لأنها تجلب المسلسلات والحلقات والتقييمات الحقيقية من TMDB، ثم تفحص قنوات YouTube الرسمية للقنوات التركية لإضافة روابط الحلقات الكاملة تلقائياً عند إعداد المفتاح <code className="text-brand-gold" dir="ltr">YOUTUBE_API_KEY</code>.
          </p>
          <p className="mt-2 text-xs text-zinc-500 leading-6">
            ملاحظة: على استضافة Netlify المجانية تتوقف دوال الخادم بعد ~30 ثانية، لذلك المزامنة الكاملة تعمل عبر GitHub Actions وليس من زر داخل الموقع.
          </p>

          <div className="mt-6 border-t border-white/10 pt-4 text-sm text-zinc-400 leading-7">
            <p className="font-semibold text-white mb-2">جدولة التحديث التلقائي</p>
            <ul className="list-disc pr-5 space-y-1">
              <li>المسلسلات: يومياً</li>
              <li>الحلقات الأخيرة: يومياً</li>
              <li>التقييمات والشعبية: يومياً</li>
              <li>فيديوهات YouTube الرسمية: يومياً (عند إعداد <code className="text-brand-gold" dir="ltr">YOUTUBE_API_KEY</code>)</li>
            </ul>
            <p className="mt-3 text-xs text-zinc-500">
              المهمة: Daily TMDB Sync في GitHub Actions (ملف <code className="text-brand-gold">.github/workflows/sync.yml</code>).
            </p>
          </div>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-white">سجل المزامنة</h2>
            <button className="btn-outline !px-3 !py-2 text-xs" onClick={load} disabled={loading}>
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> تحديث
            </button>
          </div>
          <div className="space-y-3 max-h-[700px] overflow-auto">
            {logs.length === 0 ? <p className="text-zinc-400 text-sm">لا توجد سجلات بعد.</p> : logs.map((log) => (
              <div key={log.id} className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    {log.status === "SUCCESS" ? <CheckCircle2 className="h-4 w-4 text-emerald-300" /> : log.status === "FAILED" ? <XCircle className="h-4 w-4 text-red-300" /> : <Clock className="h-4 w-4 text-amber-300" />}
                    <span className="font-semibold text-white text-sm">{TYPE_LABELS[log.type] || log.type}</span>
                    <span className={`text-xs ${log.status === "SUCCESS" ? "text-emerald-300" : log.status === "FAILED" ? "text-red-300" : "text-amber-300"}`}>{log.status}</span>
                  </div>
                  <span className="text-[11px] text-zinc-500">{new Date(log.createdAt).toLocaleString("ar-EG")}</span>
                </div>
                {log.message && <p className="mt-2 text-xs text-zinc-400 leading-6">{log.message}</p>}
                {log.details?.totalSeasons !== undefined && (
                  <div className="mt-2 rounded-lg bg-white/[0.03] px-3 py-2 text-xs text-zinc-400">
                    <div className="flex flex-wrap justify-between gap-2">
                      <span>تقدم فحص المواسم</span>
                      <span dir="ltr">{log.details.scanned ?? 0} / {log.details.batchSize ?? 0} في الدفعة</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-emerald-400"
                        style={{
                          width: `${Math.min(100, Math.round(((log.details.scanned ?? 0) / Math.max(1, log.details.batchSize ?? 1)) * 100))}%`,
                        }}
                      />
                    </div>
                    <p className="mt-1.5" dir="ltr">
                      {log.details.totalSeasons ?? 0} total seasons · next cursor {log.details.nextCursor ?? log.details.cursor ?? 0}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
