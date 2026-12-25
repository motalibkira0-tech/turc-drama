import Link from "next/link";
import { Tv, Instagram, Youtube, Facebook } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#070707]">
      <div className="container-shell py-12">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-red to-brand-redDark">
                <Tv className="h-5 w-5 text-white" />
              </div>
              <div>
                <div className="text-xl font-extrabold text-white">دراما تركية</div>
                <div className="text-sm text-brand-gold">Turc Drama</div>
              </div>
            </div>
            <p className="mt-4 max-w-xl text-sm leading-7 text-zinc-400">
              منصتك العربية لمتابعة المسلسلات التركية: المسلسلات الجديدة، مواعيد العرض، الحلقات، الممثلون، والتقييمات من مصدر واحد.
            </p>
            <div className="mt-4 flex items-center gap-3 text-zinc-400">
              <a href="https://www.facebook.com/" aria-label="Facebook" className="rounded-lg border border-white/10 p-2 hover:text-white hover:border-brand-gold/40 transition"><Facebook className="h-4 w-4" /></a>
              <a href="https://www.instagram.com/" aria-label="Instagram" className="rounded-lg border border-white/10 p-2 hover:text-white hover:border-brand-gold/40 transition"><Instagram className="h-4 w-4" /></a>
              <a href="https://www.youtube.com/" aria-label="YouTube" className="rounded-lg border border-white/10 p-2 hover:text-white hover:border-brand-gold/40 transition"><Youtube className="h-4 w-4" /></a>
            </div>
          </div>

          <div>
            <h3 className="font-bold text-white mb-3">روابط سريعة</h3>
            <ul className="space-y-2 text-sm text-zinc-400">
              <li><Link href="/" className="hover:text-brand-gold transition">الرئيسية</Link></li>
              <li><Link href="/search" className="hover:text-brand-gold transition">بحث المسلسلات</Link></li>
              <li><Link href="/schedule" className="hover:text-brand-gold transition">جدول العرض</Link></li>
              <li><Link href="/articles" className="hover:text-brand-gold transition">أخبار وتحليلات</Link></li>
              <li><Link href="/favorites" className="hover:text-brand-gold transition">المفضلة</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold text-white mb-3">الموقع</h3>
            <ul className="space-y-2 text-sm text-zinc-400">
              <li><Link href="/about" className="hover:text-brand-gold transition">من نحن</Link></li>
              <li><Link href="/privacy" className="hover:text-brand-gold transition">سياسة الخصوصية</Link></li>
              <li><Link href="/admin/login" className="hover:text-brand-gold transition">دخول الإدارة</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="text-xs leading-6 text-zinc-500 max-w-3xl">
            <p>
              هذا المنتج يستخدم واجهة TMDB API ولكنه غير معتمد أو موثق من TMDB.
              بيانات المسلسلات والصور مقدمة من <a href="https://www.themoviedb.org/" target="_blank" rel="noopener noreferrer" className="text-zinc-300 hover:text-brand-gold underline">TMDB</a>.
            </p>
            <p className="mt-2">
              © {new Date().getFullYear()} دراما تركية | Turc Drama. جميع الحقوق محفوظة. لا يستضيف الموقع حلقات محمية بحقوق النشر.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <a href="https://www.themoviedb.org/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-zinc-300 hover:border-brand-gold/30">
              <span className="inline-block rounded bg-[#01b4e4] px-1.5 py-0.5 font-black text-[10px] text-[#0d253f]">TMDB</span>
              <span>مصدر بيانات المسلسلات</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
