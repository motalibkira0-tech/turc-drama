"use client";

import { Heart } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const KEY = "td_favorites";

function readFavs(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export function FavoriteButton({ slug, className }: { slug: string; className?: string }) {
  const [fav, setFav] = useState(false);

  useEffect(() => {
    setFav(readFavs().includes(slug));
  }, [slug]);

  const toggle = () => {
    const current = readFavs();
    const next = current.includes(slug) ? current.filter((s) => s !== slug) : [...current, slug];
    localStorage.setItem(KEY, JSON.stringify(next));
    setFav(next.includes(slug));
  };

  return (
    <button
      onClick={toggle}
      className={cn(
        "inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 font-semibold transition",
        fav
          ? "border-brand-red/50 bg-brand-red/15 text-brand-red"
          : "border-white/15 bg-white/5 text-white hover:bg-white/10",
        className
      )}
      aria-pressed={fav}
      aria-label={fav ? "إزالة من المفضلة" : "إضافة إلى المفضلة"}
    >
      <Heart className={cn("h-4 w-4", fav && "fill-current")} />
      {fav ? "في المفضلة" : "أضف إلى المفضلة"}
    </button>
  );
}

export function useFavorites() {
  const [slugs, setSlugs] = useState<string[]>([]);
  useEffect(() => { setSlugs(readFavs()); }, []);
  return slugs;
}
