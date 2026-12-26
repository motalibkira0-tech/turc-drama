import Link from "next/link";
import { LayoutDashboard, Tv, PlayCircle, Newspaper, RefreshCw, Settings, LogOut, Home } from "lucide-react";

const nav = [
  { href: "/admin", label: "لوحة التحكم", icon: LayoutDashboard },
  { href: "/admin/series", label: "المسلسلات", icon: Tv },
  { href: "/admin/episodes", label: "مشغل الحلقات", icon: PlayCircle },
  { href: "/admin/episodes/add", label: "إضافة حلقات يدوياً", icon: PlayCircle },
  { href: "/admin/articles", label: "الأخبار والتحليلات", icon: Newspaper },
  { href: "/admin/sync", label: "المزامنة", icon: RefreshCw },
  { href: "/admin/settings", label: "الإعدادات", icon: Settings },
];

export function AdminShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="container-shell py-6 md:py-8">
      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="card-surface p-4 h-fit lg:sticky lg:top-20">
          <div className="mb-4 px-2">
            <p className="text-xs text-zinc-500">لوحة تحكم الموقع</p>
            <p className="font-extrabold text-white">دراما تركية</p>
          </div>
          <nav className="space-y-1">
            {nav.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-zinc-300 hover:bg-white/5 hover:text-white transition">
                  <Icon className="h-4 w-4 text-brand-gold" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-4 border-t border-white/10 pt-4 space-y-1">
            <Link href="/" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-zinc-300 hover:bg-white/5 hover:text-white">
              <Home className="h-4 w-4" /> الموقع
            </Link>
            <form action="/api/admin/logout" method="post">
              <button className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-zinc-300 hover:bg-white/5 hover:text-white text-right">
                <LogOut className="h-4 w-4" /> تسجيل الخروج
              </button>
            </form>
          </div>
        </aside>
        <section>
          <div className="mb-5">
            <h1 className="text-2xl md:text-3xl font-extrabold text-white">{title}</h1>
          </div>
          {children}
        </section>
      </div>
    </div>
  );
}
