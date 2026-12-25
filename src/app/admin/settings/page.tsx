"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Save } from "lucide-react";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({
    site_name: "دراما تركية",
    site_tagline: "دليلك الأول للمسلسلات التركية",
    featured_series_limit: "6",
    announcement: "",
  });
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/admin/settings", { cache: "no-store" });
      const data = await res.json();
      if (data.settings) setSettings((s) => ({ ...s, ...data.settings }));
    })();
  }, []);

  const save = async () => {
    setSaving(true); setMsg("");
    try {
      const res = await fetch("/api/admin/settings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(settings) });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "فشل الحفظ");
      setMsg("تم حفظ الإعدادات.");
    } catch (e: any) {
      setMsg(e.message || "خطأ");
    } finally { setSaving(false); }
  };

  return (
    <AdminShell title="إعدادات الموقع">
      <div className="max-w-2xl card-surface p-5 space-y-4">
        <div>
          <label className="label">اسم الموقع</label>
          <input className="input" value={settings.site_name || ""} onChange={(e) => setSettings({ ...settings, site_name: e.target.value })} />
        </div>
        <div>
          <label className="label">الوصف القصير (Tagline)</label>
          <input className="input" value={settings.site_tagline || ""} onChange={(e) => setSettings({ ...settings, site_tagline: e.target.value })} />
        </div>
        <div>
          <label className="label">عدد المسلسلات المميزة في السلايدر</label>
          <input className="input" type="number" min={3} max={12} value={settings.featured_series_limit || "6"} onChange={(e) => setSettings({ ...settings, featured_series_limit: e.target.value })} />
        </div>
        <div>
          <label className="label">إعلان / تنبيه علوي (اختياري)</label>
          <textarea className="input min-h-[100px]" value={settings.announcement || ""} onChange={(e) => setSettings({ ...settings, announcement: e.target.value })} placeholder="أي رسالة تظهر في الموقع (يمكن تطويرها لاحقاً)" />
        </div>

        {msg && <div className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-200">{msg}</div>}
        <button className="btn-primary" onClick={save} disabled={saving}><Save className="h-4 w-4" /> {saving ? "جارٍ الحفظ..." : "حفظ الإعدادات"}</button>

        <div className="border-t border-white/10 pt-4 text-sm text-zinc-400 leading-7">
          <p className="font-semibold text-white mb-2">ملاحظات مهمة</p>
          <ul className="list-disc pr-5 space-y-1">
            <li>ضع مفتاح TMDB في متغير البيئة <code className="text-brand-gold">TMDB_API_KEY</code> فقط (ليس في الكود).</li>
            <li>لتشغيل التحديث التلقائي بدون Vercel، استخدم cron-job.org مع رابط cron ورأس <code className="text-brand-gold">CRON_SECRET</code>.</li>
            <li>احفظ إسناد TMDB في الفوتر (موجود بالفعل) ولا تستخدمه بشكل مضلل.</li>
          </ul>
        </div>
      </div>
    </AdminShell>
  );
}
