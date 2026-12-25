"use client";

import { useEffect, useState } from "react";
import { SeriesCard } from "@/components/SeriesCard";
import { Heart } from "lucide-react";
import Link from "next/link";

const KEY = "td_favorites";

export default function FavoritesPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const run = async () => {
      try {
        const raw = localStorage.getItem(KEY);
        const slugs: string[] = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(slugs) || slugs.length === 0) {
          setItems([]);
          return;
        }
        const res = await fetch("/api/series/by-slugs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ slugs }),
        });
        const data = await res.json();
        setItems(data.items || []);
      } catch {
        setItems([]);
      } finally {
        setLoading(false);
      }
    };
    run();
  }, []);

  return (
    <div className="container-shell py-8 md:py-12">
      <div className="mb-8">
        <p className="text-brand-gold font-semibold mb-2">قائمتك الخاصة</p>
        <h1 className="text-3xl md:text-4xl font-extrabold text-white">المسلسلات المفضلة</h1>
        <p className="mt-2 text-zinc-400">المسلسلات التي حفظتها للمتابعة. (تُحفظ على جهازك)</p>
      </div>

      {loading ? (
        <div className="text-zinc-400 py-10">جارٍ التحميل...</div>
      ) : items.length === 0 ? (
        <div className="card-surface p-10 text-center">
          <Heart className="h-10 w-10 text-brand-red mx-auto mb-3" />
          <h2 className="text-xl font-bold text-white">لا توجد مسلسلات في المفضلة بعد</h2>
          <p className="text-zinc-400 mt-2 mb-5">احفظ المسلسلات التي تتابعها لتعود إليها بسهولة.</p>
          <Link href="/search" className="btn-primary">تصفح المسلسلات</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-5">
          {items.map((s) => <SeriesCard key={s.slug} series={s} />)}
        </div>
      )}
    </div>
  );
}
