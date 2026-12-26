"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, Heart, Menu, X, Tv } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/", label: "الرئيسية" },
  { href: "/#latest-episodes", label: "آخر الحلقات" },
  { href: "/search", label: "جميع المسلسلات" },
  { href: "/schedule", label: "جدول العرض" },
  { href: "/articles", label: "أخبار وتحليلات" },
];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-black/75 backdrop-blur-xl">
      <div className="container-shell flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-red to-brand-redDark shadow-glow">
            <Tv className="h-5 w-5 text-white" />
          </div>
          <div className="leading-tight">
            <div className="text-lg font-extrabold text-white group-hover:text-brand-gold transition-colors">دراما تركية</div>
            <div className="text-[11px] text-brand-gold/90 tracking-wide">Turc Drama</div>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-semibold text-zinc-300 transition hover:bg-white/5 hover:text-white",
                ((item.href === "/" && pathname === "/") || (item.href === "/search" && pathname.startsWith("/search")) || (item.href === "/schedule" && pathname.startsWith("/schedule")) || (item.href === "/articles" && pathname.startsWith("/articles"))) && "bg-white/5 text-brand-gold"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/search" className="btn-outline !px-3 !py-2" aria-label="بحث">
            <Search className="h-4 w-4" />
            <span className="hidden sm:inline">بحث</span>
          </Link>
          <Link href="/favorites" className="hidden sm:inline-flex btn-outline !px-3 !py-2" aria-label="المفضلة">
            <Heart className="h-4 w-4" />
          </Link>
          <button className="md:hidden btn-outline !px-3 !py-2" onClick={() => setOpen((v) => !v)} aria-label="القائمة">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-white/10 bg-black/95">
          <nav className="container-shell py-3 flex flex-col gap-1">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "rounded-lg px-3 py-2.5 text-sm font-semibold text-zinc-200 hover:bg-white/5",
                  ((item.href === "/" && pathname === "/") || (item.href === "/search" && pathname.startsWith("/search")) || (item.href === "/schedule" && pathname.startsWith("/schedule")) || (item.href === "/articles" && pathname.startsWith("/articles"))) && "bg-white/5 text-brand-gold"
                )}
              >
                {item.label}
              </Link>
            ))}
            <Link href="/search" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-semibold text-zinc-200 hover:bg-white/5">
              البحث
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
