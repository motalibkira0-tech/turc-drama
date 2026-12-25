"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Plus, Trash2, Save, Eye } from "lucide-react";

type Article = {
  id: number;
  slug: string;
  title: string;
  excerpt: string | null;
  content: string;
  coverImage: string | null;
  status: "DRAFT" | "PUBLISHED";
  type: string;
  seriesId: number | null;
  isFeatured: boolean;
  updatedAt: string;
  series?: { nameAr: string | null; nameTr: string | null; originalName: string | null } | null;
};

const empty: Partial<Article> = {
  title: "",
  excerpt: "",
  content: "<h2>عنوان القسم</h2>\n<p>اكتب التحليل أو الخبر هنا...</p>",
  coverImage: "",
  status: "DRAFT",
  type: "news",
  seriesId: null,
  isFeatured: false,
};

export default function AdminArticlesPage() {
  const [items, setItems] = useState<Article[]>([]);
  const [form, setForm] = useState<Partial<Article>>(empty);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const load = async () => {
    setLoading(true);
    const res = await fetch("/api/admin/articles", { cache: "no-store" });
    const data = await res.json();
    setItems(data.items || []);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const save = async () => {
    setSaving(true);
    setMsg("");
    try {
      const isNew = !editingId;
      const url = isNew ? "/api/admin/articles" : `/api/admin/articles/${editingId}`;
      const method = isNew ? "POST" : "PATCH";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "فشل الحفظ");
      setMsg(isNew ? "تم إنشاء المقال" : "تم حفظ التعديلات");
      setEditingId(isNew ? data.article.id : editingId);
      await load();
    } catch (e: any) {
      setMsg(e.message || "خطأ");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: number) => {
    if (!confirm("هل تريد حذف هذا المقال؟")) return;
    await fetch(`/api/admin/articles/${id}`, { method: "DELETE" });
    if (editingId === id) { setEditingId(null); setForm(empty); }
    await load();
  };

  const startNew = () => { setEditingId(null); setForm(empty); setMsg(""); };

  const edit = async (id: number) => {
    const res = await fetch(`/api/admin/articles/${id}`, { cache: "no-store" });
    const data = await res.json();
    if (data.item) {
      setForm({
        title: data.item.title,
        excerpt: data.item.excerpt || "",
        content: data.item.content || "",
        coverImage: data.item.coverImage || "",
        status: data.item.status,
        type: data.item.type,
        seriesId: data.item.seriesId,
        isFeatured: data.item.isFeatured,
      });
      setEditingId(data.item.id);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <AdminShell title="الأخبار والمقالات">
      <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
        <div className="card-surface p-5">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="font-bold text-white">{editingId ? "تعديل مقال" : "مقال جديد"}</h2>
            <button className="btn-outline !px-3 !py-2 text-sm" onClick={startNew}><Plus className="h-4 w-4" /> جديد</button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="label">عنوان المقال</label>
              <input className="input" value={form.title || ""} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="عنوان المقال" />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="label">النوع</label>
                <select className="input" value={form.type || "news"} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  <option value="news">خبر</option>
                  <option value="analysis">تحليل حلقة</option>
                  <option value="recap">ملخص</option>
                  <option value="list">قائمة</option>
                  <option value="actors">أخبار الممثلين</option>
                </select>
              </div>
              <div>
                <label className="label">الحالة</label>
                <select className="input" value={form.status || "DRAFT"} onChange={(e) => setForm({ ...form, status: e.target.value as any })}>
                  <option value="DRAFT">مسودة</option>
                  <option value="PUBLISHED">منشور</option>
                </select>
              </div>
            </div>
            <div>
              <label className="label">رابط صورة الغلاف (اختياري)</label>
              <input className="input" value={form.coverImage || ""} onChange={(e) => setForm({ ...form, coverImage: e.target.value })} placeholder="https://..." />
            </div>
            <div>
              <label className="label">مقتطف قصير</label>
              <textarea className="input min-h-[80px]" value={form.excerpt || ""} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} placeholder="وصف مختصر يظهر في البطاقات" />
            </div>
            <div>
              <label className="label">المحتوى (HTML بسيط)</label>
              <textarea className="input min-h-[280px] font-mono text-sm leading-6" dir="ltr" value={form.content || ""} onChange={(e) => setForm({ ...form, content: e.target.value })} />
              <p className="mt-2 text-xs text-zinc-500">يدعم HTML بسيط: &lt;h2&gt;، &lt;p&gt;، &lt;ul&gt;، &lt;img&gt;، &lt;iframe&gt; (YouTube embed) إلخ. المحتوى مسؤولية المحرر.</p>
            </div>
            <label className="inline-flex items-center gap-2 text-sm text-zinc-300">
              <input type="checkbox" checked={!!form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} />
              مقال مميز
            </label>

            {msg && <div className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-200">{msg}</div>}

            <div className="flex gap-3">
              <button className="btn-primary" onClick={save} disabled={saving || !form.title}><Save className="h-4 w-4" /> {saving ? "جارٍ الحفظ..." : "حفظ المقال"}</button>
              {editingId && (
                <a href={`/articles/${items.find(i=>i.id===editingId)?.slug || ""}`} target="_blank" className="btn-outline">
                  <Eye className="h-4 w-4" /> معاينة
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="card-surface p-5">
          <h2 className="font-bold text-white mb-4">المقالات</h2>
          {loading ? <p className="text-zinc-400 text-sm">جارٍ التحميل...</p> : items.length === 0 ? <p className="text-zinc-400 text-sm">لا توجد مقالات بعد.</p> : (
            <div className="space-y-3">
              {items.map((a) => (
                <div key={a.id} className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
                  <div className="flex items-start justify-between gap-3">
                    <button onClick={() => edit(a.id)} className="text-right min-w-0">
                      <p className="font-semibold text-white text-sm line-clamp-2 hover:text-brand-gold transition">{a.title}</p>
                      <p className="text-[11px] text-zinc-500 mt-1">{a.status === "PUBLISHED" ? "منشور" : "مسودة"} • {a.type}</p>
                    </button>
                    <button onClick={() => remove(a.id)} className="text-zinc-500 hover:text-red-300 p-1" aria-label="حذف"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
