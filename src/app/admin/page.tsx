import prisma from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import { formatDateAr } from "@/lib/utils";
import Link from "next/link";
import { Tv, Newspaper, AlertTriangle, Clock } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [seriesCount, articleCount, lastSync, failedSyncs, recentLogs] = await Promise.all([
    prisma.series.count(),
    prisma.article.count(),
    prisma.syncLog.findFirst({ where: { status: "SUCCESS" }, orderBy: { finishedAt: "desc" } }),
    prisma.syncLog.count({ where: { status: "FAILED", createdAt: { gte: new Date(Date.now() - 7 * 24 * 3600 * 1000) } } }),
    prisma.syncLog.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
  ]);

  const cards = [
    { label: "عدد المسلسلات", value: seriesCount, icon: Tv, color: "text-brand-gold" },
    { label: "عدد المقالات", value: articleCount, icon: Newspaper, color: "text-sky-300" },
    { label: "عمليات فاشلة (7 أيام)", value: failedSyncs, icon: AlertTriangle, color: "text-red-300" },
    { label: "آخر تحديث ناجح", value: lastSync?.finishedAt ? formatDateAr(lastSync.finishedAt) : "لم يتم بعد", icon: Clock, color: "text-emerald-300" },
  ];

  return (
    <AdminShell title="لوحة التحكم">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="card-surface p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-zinc-400">{c.label}</p>
                <Icon className={`h-5 w-5 ${c.color}`} />
              </div>
              <p className="mt-3 text-2xl font-extrabold text-white">{typeof c.value === 'number' ? c.value.toLocaleString("ar-EG") : c.value}</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="card-surface p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-white">إجراءات سريعة</h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/admin/sync" className="btn-primary">تشغيل المزامنة</Link>
            <Link href="/admin/articles" className="btn-outline">إضافة مقال</Link>
            <Link href="/admin/series" className="btn-outline">إدارة المسلسلات</Link>
            <Link href="/admin/settings" className="btn-outline">إعدادات الموقع</Link>
          </div>
          <p className="mt-4 text-sm text-zinc-400 leading-7">
            يتم تحديث المسلسلات تلقائياً عبر Cron (Vercel Cron أو cron-job.org). يمكنك أيضاً تشغيل المزامنة يدوياً من صفحة المزامنة.
          </p>
        </div>

        <div className="card-surface p-5">
          <h2 className="font-bold text-white mb-4">آخر عمليات المزامنة</h2>
          <div className="space-y-3">
            {recentLogs.length === 0 ? (
              <p className="text-sm text-zinc-400">لا توجد سجلات بعد.</p>
            ) : recentLogs.map((log) => (
              <div key={log.id} className="flex items-start justify-between gap-3 border-b border-white/5 pb-3 last:border-0 last:pb-0">
                <div>
                  <p className="text-sm font-semibold text-white">{log.type} <span className={log.status === "SUCCESS" ? "text-emerald-300" : log.status === "FAILED" ? "text-red-300" : "text-amber-300"}>({log.status})</span></p>
                  <p className="text-xs text-zinc-400 mt-1 line-clamp-2">{log.message || "-"}</p>
                </div>
                <p className="text-[11px] text-zinc-500 whitespace-nowrap">{formatDateAr(log.createdAt)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
