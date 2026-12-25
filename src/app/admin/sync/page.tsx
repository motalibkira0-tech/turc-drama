"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { RefreshCw, CheckCircle2, XCircle, Clock } from "lucide-react";

type Log = { id: number; type: string; status: string; message: string | null; createdAt: string; finishedAt: string | null };

export default function AdminSyncPage() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const load = async () => {
    const res = await fetch("/api/admin/sync", { cache: "no-store" });
    const data = await res.json();
    setLogs(data.items || []);
  };

  useEffect(() => { load(); }, []);

  const run = async (type: string) => {
    setLoading(true);
    setMsg(`جارٍ تشغيل المزامنة: ${type} ...`);
    try {
      const res = await fetch("/api/admin/sync", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "فشلت المزامنة");
      setMsg(`تمت المزامنة بنجاح (${type}).`);
      await load();
    } catch (e: any) {
      setMsg(`خطأ: ${e.message || "فشل غير معروف"}`);
      await load();
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminShell title="المزامنة والتحديث">
      <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
        <div className="card-surface p-5">
          <h2 className="font-bold text-white mb-4">تشغيل يدوي</h2>
          <div className="space-y-3">
            <button disabled={loading} onClick={() => run("series")} className="btn-primary w-full justify-center"><RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> مزامنة المسلسلات (اكتشاف/تحديث)</button>
            <button disabled={loading} onClick={() => run("episodes")} className="btn-outline w-full justify-center"><RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> تحديث الحلقات الأخيرة</button>
            <button disabled={loading} onClick={() => run("ratings")} className="btn-outline w-full justify-center"><RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> تحديث التقييمات والشعبية</button>
          </div>
          {msg && <div className="mt-4 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-200">{msg}</div>}

          <div className="mt-6 border-t border-white/10 pt-4 text-sm text-zinc-400 leading-7">
            <p className="font-semibold text-white mb-2">الجدولة التلقائية (Vercel Cron)</p>
            <ul className="list-disc pr-5 space-y-1">
              <li>المسلسلات الجديدة: كل 6 ساعات</li>
              <li>الحلقات: كل 3 ساعات</li>
              <li>التقييمات والشعبية: يومياً</li>
            </ul>
            <p className="mt-3 text-xs text-zinc-500">على Vercel Hobby قد تكون حدود Cron محدودة/يومية حسب الخطة. بديل مجاني: cron-job.org لاستدعاء روابط /api/cron/* مع ترويسة Authorization: Bearer CRON_SECRET.</p>
          </div>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-white">سجل المزامنة</h2>
            <button className="btn-outline !px-3 !py-2 text-xs" onClick={load}>تحديث</button>
          </div>
          <div className="space-y-3 max-h-[700px] overflow-auto">
            {logs.length === 0 ? <p className="text-zinc-400 text-sm">لا توجد سجلات بعد.</p> : logs.map((log) => (
              <div key={log.id} className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    {log.status === "SUCCESS" ? <CheckCircle2 className="h-4 w-4 text-emerald-300" /> : log.status === "FAILED" ? <XCircle className="h-4 w-4 text-red-300" /> : <Clock className="h-4 w-4 text-amber-300" />}
                    <span className="font-semibold text-white text-sm">{log.type}</span>
                    <span className={`text-xs ${log.status === "SUCCESS" ? "text-emerald-300" : log.status === "FAILED" ? "text-red-300" : "text-amber-300"}`}>{log.status}</span>
                  </div>
                  <span className="text-[11px] text-zinc-500">{new Date(log.createdAt).toLocaleString("ar-EG")}</span>
                </div>
                {log.message && <p className="mt-2 text-xs text-zinc-400 leading-6">{log.message}</p>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
